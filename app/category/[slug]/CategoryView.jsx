"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

import ProductCard from "@/Components/Product/ProductCard";
import Navbar from "@/Components/Navbar";
import CartWrapper from "@/Components/Cart/CartWrapper";

// ─── CONSTANTS ──────────────────────────────────────────────────────

// Tailwind ships no scrollbar-hiding utility, so use arbitrary values
// (works for both the category row and the sort row).
const HIDE_SCROLLBAR =
    "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";

// Hides the browser's native ✕ on type="search" (we render our own).
const HIDE_NATIVE_CLEAR =
    "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none";

// Safety net: if a category switch never finishes, unlock the chips.
const TRANSITION_TIMEOUT_MS = 2500;

// ─── HELPERS ────────────────────────────────────────────────────────

const firstVariant = (p) => p.variants?.[0];

const discountPct = (p) => {
    const v = firstVariant(p);

    return v && v.mrp > v.price
        ? Math.round(((v.mrp - v.price) / v.mrp) * 100)
        : 0;
};

const inStock = (p) => p.isAvailable !== false;

// Everything a shopper might type to find a product.
// Add `tags` / `aliases` arrays to products for Hinglish names
// (e.g. aliases: ["doodh", "dudh"]) and they are searched automatically.
const buildHaystack = (p) =>
    [
        p.name,
        p.brand,
        ...(p.variants?.map((v) => v.label) ?? []),
        ...(Array.isArray(p.tags) ? p.tags : []),
        ...(Array.isArray(p.aliases) ? p.aliases : []),
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

const SORTS = [
    { id: "popular", label: "Popular" },
    { id: "price-asc", label: "Price: Low to High" },
    { id: "discount", label: "Biggest discount" },
];

const sorters = {
    popular: (a, b) =>
        Number(!!b.featured) - Number(!!a.featured) ||
        discountPct(b) - discountPct(a),

    "price-asc": (a, b) =>
        (firstVariant(a)?.price ?? 0) - (firstVariant(b)?.price ?? 0),

    discount: (a, b) => discountPct(b) - discountPct(a),
};

// ─── CATEGORY VIEW ──────────────────────────────────────────────────

export default function CategoryView({
    slug,
    categoryName,
    categories, // [{ slug, name }]
    products, // only the products of THIS category
}) {
    const router = useRouter();
    const shouldReduceMotion = useReducedMotion();

    // ─── STATE ───────────────────────────────────────────────────────

    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("popular");

    const [liquid, setLiquid] = useState({ x: 0, width: 0, ready: false });
    const [pendingSlug, setPendingSlug] = useState(null);
    const [flowDirection, setFlowDirection] = useState("right");

    // ─── REFS ────────────────────────────────────────────────────────

    const scrollerRef = useRef(null);
    const trackRef = useRef(null);
    const chipRefs = useRef(new Map());

    const pendingSlugRef = useRef(null);
    const pendingXRef = useRef(0);
    const timeoutRef = useRef(null);

    // ─── RESET SEARCH WHEN CATEGORY CHANGES ──────────────────────────
    // The page component stays mounted when only the slug changes,
    // so without this a search like "amul" would leak into the next category.

    useEffect(() => {
        setQuery("");
    }, [slug]);

    // ─── PRODUCT DATA ────────────────────────────────────────────────

    const indexed = useMemo(
        () => products.map((p) => ({ p, hay: buildHaystack(p) })),
        [products]
    );

    const inStockCount = useMemo(
        () => products.filter(inStock).length,
        [products]
    );

    const maxDiscount = useMemo(
        () => Math.max(0, ...products.filter(inStock).map(discountPct)),
        [products]
    );

    const visible = useMemo(() => {
        const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

        // Every word typed must match somewhere ("amul butter" finds Amul Butter)
        const list = tokens.length
            ? indexed
                .filter(({ hay }) => tokens.every((t) => hay.includes(t)))
                .map(({ p }) => p)
            : products;

        return [...list].sort(
            (a, b) =>
                Number(!inStock(a)) - Number(!inStock(b)) || sorters[sort](a, b)
        );
    }, [indexed, products, query, sort]);

    // ─── LIQUID POSITION ─────────────────────────────────────────────

    const measureActive = useCallback(() => {
        const track = trackRef.current;
        const chip = chipRefs.current.get(slug);

        if (!track || !chip) return;

        const t = track.getBoundingClientRect();
        const c = chip.getBoundingClientRect();

        const x = c.left - t.left;
        const width = c.width;

        // Skip no-op updates so ResizeObserver can't cause render loops
        setLiquid((prev) =>
            prev.ready &&
                Math.abs(prev.x - x) < 0.5 &&
                Math.abs(prev.width - width) < 0.5
                ? prev
                : { x, width, ready: true }
        );
    }, [slug]);

    // Always-fresh handle for timers and observers
    const measureRef = useRef(measureActive);
    useEffect(() => {
        measureRef.current = measureActive;
    }, [measureActive]);

    const clearPending = useCallback(() => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
        }
        pendingSlugRef.current = null;
        setPendingSlug(null);
    }, []);

    // Sync liquid + center the active chip whenever the route changes
    useEffect(() => {
        // Center the chip inside the chip row ONLY.
        // (scrollIntoView could also scroll the whole page.)
        const scroller = scrollerRef.current;
        const chip = chipRefs.current.get(slug);

        if (scroller && chip) {
            const s = scroller.getBoundingClientRect();
            const c = chip.getBoundingClientRect();

            scroller.scrollTo({
                left:
                    scroller.scrollLeft +
                    (c.left + c.width / 2) -
                    (s.left + s.width / 2),
                behavior: "auto",
            });
        }

        // A transition is already carrying the liquid to this slug
        if (pendingSlugRef.current === slug) return;

        const frame = requestAnimationFrame(measureActive);
        return () => cancelAnimationFrame(frame);
    }, [slug, measureActive]);

    // Re-measure when pill widths change (web font swap, etc.)
    useEffect(() => {
        const track = trackRef.current;
        if (!track || typeof ResizeObserver === "undefined") return;

        const observer = new ResizeObserver(() => {
            if (!pendingSlugRef.current) measureRef.current();
        });

        observer.observe(track);
        return () => observer.disconnect();
    }, []);

    // Clear timers on unmount
    useEffect(() => {
        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, []);

    // ─── CATEGORY NAVIGATION ─────────────────────────────────────────

    const handleCategoryClick = (e, categorySlug) => {
        // Let the browser handle new-tab / modified clicks
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
            return;
        }

        e.preventDefault();

        if (categorySlug === slug || pendingSlugRef.current) return;

        const track = trackRef.current;
        const source = chipRefs.current.get(slug);
        const target = chipRefs.current.get(categorySlug);

        // Tab-like navigation: replace, so Back doesn't walk through
        // every category the user tapped.
        if (shouldReduceMotion || !track || !source || !target) {
            // let the liquid get moving before the heavy re-render
            setTimeout(() => router.replace(`/category/${categorySlug}`), 180);;
            return;
        }

        const trackRect = track.getBoundingClientRect();
        const sourceRect = source.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();

        const sourceX = sourceRect.left - trackRect.left;
        const nextX = targetRect.left - trackRect.left;

        setFlowDirection(nextX >= sourceX ? "right" : "left");

        // Lock further clicks until the liquid lands
        pendingSlugRef.current = categorySlug;
        pendingXRef.current = nextX;
        setPendingSlug(categorySlug);

        setLiquid({ x: nextX, width: targetRect.width, ready: true });

        // If the animation never completes or navigation fails,
        // unlock and snap back to the real active chip.
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            clearPending();
            measureRef.current();
        }, TRANSITION_TIMEOUT_MS);

        router.replace(`/category/${categorySlug}`);
    };

    const handleLiquidComplete = (definition) => {
        if (!pendingSlugRef.current) return;

        // Ignore completions of any other animation (e.g. a zero-distance one)
        if (
            definition &&
            typeof definition.x === "number" &&
            Math.abs(definition.x - pendingXRef.current) > 0.5
        ) {
            return;
        }

        clearPending();
    };

    // ─── BACK NAVIGATION ─────────────────────────────────────────────

    const goBack = () => {
        let canGoBack;

        // Navigation API: knows whether there is a same-origin entry behind us
        if (
            typeof window.navigation?.canGoBack === "boolean"
        ) {
            canGoBack = window.navigation.canGoBack;
        } else {
            // Fallback: only go back if the user came from our own site
            let sameOrigin = false;
            try {
                sameOrigin =
                    !!document.referrer &&
                    new URL(document.referrer).origin === window.location.origin;
            } catch { }
            canGoBack = window.history.length > 1 && sameOrigin;
        }

        if (canGoBack) router.back();
        else router.push("/");
    };

    // ─── UI ──────────────────────────────────────────────────────────

    const gooeyOn = !!pendingSlug && !shouldReduceMotion;

    return (
        <div className="px-4 pt-4 pb-44 min-h-screen bg-slate-50">
            <Navbar showSearch={false} />

            {/* ─── HEADER ─────────────────────────────────────────────── */}

            <div className="sticky top-0 z-30 -mx-4 px-4 pt-2 pb-3 bg-slate-50/95 backdrop-blur border-b border-[#E8E6E1]">
                <div className="flex items-center gap-3">
                    <button
                        onClick={goBack}
                        aria-label="Go back"
                        className="w-10 h-10 shrink-0 rounded-full bg-white border border-[#E8E6E1] flex items-center justify-center text-lg active:bg-gray-100"
                    >
                        ←
                    </button>

                    <div className="min-w-0">
                        <h1 className="text-xl font-bold capitalize leading-tight truncate">
                            {categoryName}
                        </h1>

                        <p className="text-[12px] text-[#8A8A8A] leading-tight">
                            {inStockCount > 0
                                ? `${inStockCount} ${inStockCount === 1 ? "item" : "items"}`
                                : "Currently unavailable"}

                            {maxDiscount > 0 && (
                                <span className="text-[#329537] font-semibold">
                                    {" "}
                                    · Up to {maxDiscount}% off
                                </span>
                            )}
                        </p>
                    </div>
                </div>

                {/* ─── CATEGORY SEARCH ─────────────────────────────────── */}

                {products.length > 0 && (
                    <div className="relative mt-2.5">
                        <input
                            type="search"
                            inputMode="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={`Search in ${categoryName}`}
                            aria-label={`Search in ${categoryName}`}
                            className={`w-full h-11 rounded-xl bg-white border border-[#E8E6E1] pl-4 pr-10 text-[15px] outline-none  focus:border-[#329537] ${HIDE_NATIVE_CLEAR}`}
                        />

                        {query && (
                            <button
                                onClick={() => setQuery("")}
                                aria-label="Clear search"
                                className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 text-gray-500"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* ─── LIQUID CATEGORY NAVIGATION ─────────────────────────── */}

            <div
                ref={scrollerRef}
                className={`-mx-4 px-4 py-2 mt-3 overflow-x-auto ${HIDE_SCROLLBAR}`}
            >
                {/* SVG GOOEY FILTER */}

                <svg
                    aria-hidden="true"
                    focusable="false"
                    className="absolute h-0 w-0 pointer-events-none"
                >
                    <defs>
                        <filter
                            id="category-liquid"
                            x="-50%"
                            y="-100%"
                            width="200%"
                            height="300%"
                            colorInterpolationFilters="sRGB"
                        >
                            <feGaussianBlur
                                in="SourceGraphic"
                                stdDeviation="4"
                                result="blur"
                            />

                            <feColorMatrix
                                in="blur"
                                mode="matrix"
                                values="
                  1 0 0 0 0
                  0 1 0 0 0
                  0 0 1 0 0
                  0 0 0 18 -8
                "
                                result="goo"
                            />
                        </filter>
                    </defs>
                </svg>

                {/* ─── CATEGORY TRACK ──────────────────────────────────── */}
                {/* isolate = own stacking context, so z-indexes below are local */}

                <div
                    ref={trackRef}
                    className="relative isolate flex w-max gap-2 py-1"
                >
                    {/* SHARED LIQUID BACKGROUND
              Layer order: white pill backdrop (auto) < liquid (1) < label (10).
              Mounted only after the first measurement, so it never
              slides in from x = 0 on first load. */}

                    {liquid.ready && (
                        <motion.div
                            initial={false}
                            animate={{ x: liquid.x, width: liquid.width }}
                            transition={
                                shouldReduceMotion
                                    ? { duration: 0 }
                                    : { type: "spring", stiffness: 320, damping: 30, mass: 0.7 }
                            }
                            onAnimationComplete={handleLiquidComplete}
                            className="absolute top-1 h-9 pointer-events-none"
                            style={{
                                left: 0,
                                zIndex: 1,
                                willChange: "transform, width",
                                // Gooey filter only while moving: cheaper at rest,
                                // and static pills look identical on every browser.
                                filter: shouldReduceMotion ? "none" : "url(#category-liquid)",
                            }}
                        >
                            {/* MAIN LIQUID BODY */}
                            <div className="absolute inset-0 rounded-full  shadow-[1.5px_1.5px_0px_#761a5b] bg-[#329537] border border-[#084121]" />

                            {/* FLOWING DROPLET (only while moving) */}
                            {pendingSlug && (
                                <motion.div
                                    key={pendingSlug}
                                    initial={{ scale: 1 }}
                                    animate={{ scale: [1, 1.15, 0.95, 1] }}
                                    transition={{ duration: 0.45, ease: "easeInOut" }}
                                    className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#329537]"
                                    style={{ [flowDirection]: "-7px" }}
                                />
                            )}
                        </motion.div>
                    )}

                    {/* CATEGORY PILLS */}

                    {categories.map((c) => {
                        const isCurrent = c.slug === slug;

                        // Highlight the destination immediately while the liquid
                        // travels, so no label is ever white-on-white mid-transition.
                        const highlighted = (pendingSlug ?? slug) === c.slug;

                        return (
                            // White backdrop + border live on the wrapper (under the liquid);
                            // the link itself is transparent so the liquid shows through.
                            <div
                                key={c.slug}
                                className="relative shrink-0 rounded-full bg-white hsadow-[inset_0_0_0_1px_#E8E6E1]"
                            >
                                <Link
                                    href={`/category/${c.slug}`}
                                    ref={(node) => {
                                        if (node) chipRefs.current.set(c.slug, node);
                                        else chipRefs.current.delete(c.slug);
                                    }}
                                    onClick={(e) => handleCategoryClick(e, c.slug)}
                                    aria-current={isCurrent ? "page" : undefined}
                                    aria-disabled={!!pendingSlug}
                                    className={`
                    relative z-10 h-9 px-4
                    rounded-full text-[13px] font-semibold
                    flex items-center justify-center whitespace-nowrap
                    transition-colors duration-200 active:opacity-70
                    ${highlighted ? "text-white" : "text-[#1A1A1A]"}
                  `}
                                >
                                    {c.name}
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ─── SORT OPTIONS ─────────────────────────────────────────── */}

            {products.length > 1 && (
                <div
                    className={`-mx-4 px-4 mt-2.5 flex gap-2 overflow-x-auto ${HIDE_SCROLLBAR}`}
                >
                    {SORTS.map((s) => (
                        <button
                            key={s.id}
                            onClick={() => setSort(s.id)}
                            aria-pressed={sort === s.id}
                            className={`
                shrink-0 h-8 px-3 rounded-lg
                text-[12px] font-medium border

                ${sort === s.id
                                    ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                                    : "bg-white text-[#5A5A5A] border-[#E8E6E1]"
                                }
              `}
                        >
                            {s.label}
                        </button>
                    ))}
                </div>
            )}

            {/* ─── PRODUCT CONTENT ──────────────────────────────────────── */}

            <div className="mt-4">
                {products.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center border border-[#E8E6E1]">
                        <h2 className="text-lg font-bold">Coming soon</h2>

                        <p className="text-gray-500 mt-2">
                            Is category me abhi saaman add ho raha hai.
                        </p>
                    </div>
                ) : visible.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center border border-[#E8E6E1]">
                        <h2 className="text-lg font-bold">No results for “{query}”</h2>

                        <p className="text-gray-500 mt-2">
                            Doosra naam try karo, ya search saaf karo.
                        </p>

                        <button
                            onClick={() => setQuery("")}
                            className="mt-4 px-5 py-2.5 rounded-xl border border-[#329537] text-[#329537] font-semibold"
                        >
                            Clear search
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {visible.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </div>

            {/* ─── CART ─────────────────────────────────────────────────── */}

            <CartWrapper />
        </div>
    );
}