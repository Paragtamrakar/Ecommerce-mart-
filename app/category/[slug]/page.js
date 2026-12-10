"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import products from "@/data/products";
import ProductCard from "@/Components/Product/ProductCard";
import Navbar from "@/Components/Navbar";
import CartWrapper from "@/Components/Cart/CartWrapper";

// ─── Helpers ─────────────────────────────────────────────────────────
const firstVariant = (p) => p.variants?.[0];

const discountPct = (p) => {
  const v = firstVariant(p);
  return v && v.mrp > v.price
    ? Math.round(((v.mrp - v.price) / v.mrp) * 100)
    : 0;
};

const inStock = (p) => p.isAvailable !== false;

const SORTS = [
  { id: "popular", label: "Popular" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "discount", label: "Biggest discount" },
];

const sorters = {
  // Featured pehle, phir zyada discount wale
  popular: (a, b) =>
    Number(!!b.featured) - Number(!!a.featured) || discountPct(b) - discountPct(a),
  "price-asc": (a, b) =>
    (firstVariant(a)?.price ?? 0) - (firstVariant(b)?.price ?? 0),
  discount: (a, b) => discountPct(b) - discountPct(a),
};

// products.js se saari categories apne aap (naam, slug, kitne items)
const CATEGORIES = Object.values(
  products.reduce((acc, p) => {
    const c = p.category;
    acc[c.slug] = acc[c.slug] || { ...c, count: 0 };
    acc[c.slug].count += 1;
    return acc;
  }, {})
);

// ─── Page ────────────────────────────────────────────────────────────
export default function CategoryPage({ params }) {
  // Next 15+ me params Promise hota hai, purane version me object
  const { slug } = typeof params?.then === "function" ? use(params) : params;

  const router = useRouter();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
  const activeChipRef = useRef(null);

  const category = CATEGORIES.find((c) => c.slug === slug);
  const categoryName = category?.name ?? slug.replaceAll("-", " ");

  const categoryProducts = useMemo(
    () => products.filter((p) => p.category.slug === slug),
    [slug]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? categoryProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.variants?.some((v) => v.label?.toLowerCase().includes(q))
      )
      : categoryProducts;

    // Out of stock hamesha sabse neeche, baaki chosen sort ke hisaab se
    return [...list].sort(
      (a, b) =>
        Number(!inStock(a)) - Number(!inStock(b)) || sorters[sort](a, b)
    );
  }, [categoryProducts, query, sort]);

  // "Up to X% off": sirf stock wale products se
  const maxDiscount = useMemo(
    () => Math.max(0, ...categoryProducts.filter(inStock).map(discountPct)),
    [categoryProducts]
  );

  // Active category chip dikhta rahe (scroll karke beech me)
  useEffect(() => {
    activeChipRef.current?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [slug]);

  const goBack = () =>
    window.history.length > 1 ? router.back() : router.push("/");

  return (
    <div className="px-4 pt-4 pb-44 min-h-screen bg-slate-50">
      <Navbar showSearch={false} />

      {/* ── STICKY HEADER: back + title + search ─────────────────────
          Agar tumhara Navbar bhi sticky hai to top-0 ki jagah uski height
          do (jaise top-[72px]), nahi to dono overlap honge. */}
      <div className="sticky top-0 z-30 -mx-4 px-4 pt-2 pb-3 bg-slate-50/95 backdrop-blur border-b border-[#E8E6E1]">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            aria-label="Go back"
            className="w-10 h-10 shrink-0 rounded-full bg-white border border-[#E8E6E1]
                       flex items-center justify-center text-lg
                       active:bg-gray-100"
          >
            ←
          </button>

          <div className="min-w-0">
            <h1 className="text-xl font-bold capitalize leading-tight truncate">
              {categoryName}
            </h1>
            {category && (
              <p className="text-[12px] text-[#8A8A8A] leading-tight">
                {category.count} {category.count === 1 ? "item" : "items"}
                {maxDiscount > 0 && (
                  <span className="text-[#329537] font-semibold">
                    {" "}· Up to {maxDiscount}% off
                  </span>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Category ke andar search */}
        {categoryProducts.length > 0 && (
          <div className="relative mt-2.5">
            <input
              type="search"
              inputMode="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search in ${categoryName}`}
              aria-label={`Search in ${categoryName}`}
              className="w-full h-11 rounded-xl bg-white border border-[#E8E6E1]
                         pl-4 pr-10 text-[15px] outline-none focus:border-[#329537]"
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

      {/* ── CATEGORY CHIPS: bina Home gaye doosri category pe jao ───── */}
      <div className="-mx-4 px-4 mt-3 flex gap-2  overflow-x-auto  scrollbar-hide">
        {CATEGORIES.map((c) => {
          const active = c.slug === slug;
          return (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              ref={active ? activeChipRef : null}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 h-9 px-4 rounded-full text-[13px] font-semibold
                          flex items-center border transition-colors
                          ${active
                  ? "bg-[#329537] text-white border-[#084121]"
                  : "bg-white text-[#1A1A1A] border-[#E8E6E1] active:bg-gray-100"
                }`}
            >
              {c.name}
            </Link>
          );
        })}
      </div>

      {/* ── SORT ──────────────────────────────────────────────────── */}
      {categoryProducts.length > 1 && (
        <div className="-mx-4 px-4 mt-2.5 flex gap-2 overflow-x-auto no-scrollbar">
          {SORTS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSort(s.id)}
              aria-pressed={sort === s.id}
              className={`shrink-0 h-8 px-3 rounded-lg text-[12px] font-medium border
                          ${sort === s.id
                  ? "bg-[#1A1A1A] text-white border-[#1A1A1A]"
                  : "bg-white text-[#5A5A5A] border-[#E8E6E1]"
                }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* ── CONTENT ───────────────────────────────────────────────── */}
      <div className="mt-4">
        {!category ? (
          // Galat URL (jaise /category/abc)
          <div className="bg-white rounded-2xl p-8 text-center border border-[#E8E6E1]">
            <h2 className="text-lg font-bold">Category not found</h2>
            <p className="text-gray-500 mt-2">
              Ye category abhi available nahi hai.
            </p>
            <Link
              href="/"
              className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-[#329537] text-white font-semibold"
            >
              Go to Home
            </Link>
          </div>
        ) : categoryProducts.length === 0 ? (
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

      <CartWrapper />
    </div>
  );
}