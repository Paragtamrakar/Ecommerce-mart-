"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPin,
  ShoppingCart,
  House,
  Search,
  LayoutGrid,
  User,
  X,
  Zap,
  Sparkles,
  ArrowLeft,
  Plus,
  Minus,
  RotateCcw,
} from "lucide-react";
import products from "@/data/products";

const SUGGESTIONS = [
  "Amul Taaza Milk",
  "Aashirvaad Atta",
  "Maggi 2-Minute Noodles",
  "Coca-Cola",
  "Fortune Sunflower Oil",
  "Lay's Magic Masala",
];

function readCart() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem("cart");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getCartCount(cart) {
  return cart.reduce((sum, item) => {
    const qty = Number(item?.quantity);
    return sum + (Number.isFinite(qty) && qty > 0 ? qty : 0);
  }, 0);
}

export default function Navbar({
  searchTerm = "",
  setSearchTerm = () => { },
  showSearch = true,
  onOpen = () => { },
  onSelectProduct = null,
  onSelectCategory = null,
  onOpenCategories = null,
  onOpenAccount = null,
  deliveryLocation = "Bus Stand Beohari",
  deliveryEta = "Fast Local Delivery",
}) {
  const pathname = usePathname();
  const topSearchInputRef = useRef(null);
  const studioInputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Typewriter state
  const [placeholder, setPlaceholder] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Interactive UI states
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSearchStudioOpen, setIsSearchStudioOpen] = useState(false);
  const [isCategorySheetOpen, setIsCategorySheetOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);

  const cartCount = useMemo(() => getCartCount(cartItems), [cartItems]);

  // Sync cart items & count safely across tabs & custom events
  useEffect(() => {
    setCartItems(readCart());

    const handleCartUpdate = () => {
      setCartItems(readCart());
    };

    const handleStorage = (e) => {
      if (e.key === "cart") {
        setCartItems(readCart());
      }
    };

    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Direct Quick-Add / Quantity update inside Search Studio
  const updateProductQuantity = (product, delta) => {
    if (typeof window === "undefined") return;
    const productId = product?._id || product?.id || product?.name;
    const variant = product?.variants?.[0] || {};
    const currentCart = readCart();

    const existingIndex = currentCart.findIndex(
      (item) => (item?._id || item?.id || item?.name) === productId
    );

    let nextCart = [...currentCart];

    if (existingIndex > -1) {
      const nextQty = (Number(nextCart[existingIndex].quantity) || 0) + delta;
      if (nextQty <= 0) {
        nextCart.splice(existingIndex, 1);
      } else {
        nextCart[existingIndex] = {
          ...nextCart[existingIndex],
          quantity: nextQty,
        };
      }
    } else if (delta > 0) {
      nextCart.push({
        _id: productId,
        id: productId,
        name: product?.name,
        price: variant?.price ?? 0,
        unit: variant?.label || variant?.unit || "",
        image: product?.images?.[0] || "",
        quantity: 1,
      });
    }

    window.localStorage.setItem("cart", JSON.stringify(nextCart));
    setCartItems(nextCart);
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const getItemQtyInCart = (product) => {
    const productId = product?._id || product?.id || product?.name;
    const found = cartItems.find(
      (item) => (item?._id || item?.id || item?.name) === productId
    );
    return found ? Number(found.quantity) || 0 : 0;
  };

  // Typewriter effect
  useEffect(() => {
    if (!showSearch || searchTerm.trim().length > 0) return;

    const currentWord = SUGGESTIONS[currentIndex] || "";
    let pauseTimer;

    const typingTimer = setTimeout(() => {
      if (!isDeleting) {
        const nextText = currentWord.slice(0, placeholder.length + 1);
        setPlaceholder(nextText);

        if (nextText === currentWord) {
          pauseTimer = setTimeout(() => {
            setIsDeleting(true);
          }, 1500);
        }
      } else {
        const nextText = currentWord.slice(0, Math.max(0, placeholder.length - 1));
        setPlaceholder(nextText);

        if (nextText === "") {
          setIsDeleting(false);
          setCurrentIndex((prev) => (prev + 1) % SUGGESTIONS.length);
        }
      }
    }, isDeleting ? 40 : 85);

    return () => {
      clearTimeout(typingTimer);
      clearTimeout(pauseTimer);
    };
  }, [placeholder, isDeleting, currentIndex, showSearch, searchTerm]);

  // Auto-focus Search Studio input when opened
  useEffect(() => {
    if (isSearchStudioOpen) {
      document.body.style.overflow = "hidden";
      const timer = setTimeout(() => {
        studioInputRef.current?.focus();
      }, 60);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = "";
      };
    }
  }, [isSearchStudioOpen]);

  // Close overlays on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsSearchFocused(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsSearchFocused(false);
        setIsSearchStudioOpen(false);
        setIsCategorySheetOpen(false);
        topSearchInputRef.current?.blur();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Extract unique categories dynamically from products
  const categories = useMemo(() => {
    const map = new Map();
    (Array.isArray(products) ? products : []).forEach((product) => {
      const catName = product?.category?.name;
      if (catName && !map.has(catName)) {
        map.set(catName, {
          name: catName,
          image: product?.category?.image || product?.images?.[0] || null,
          count: 1,
        });
      } else if (catName) {
        const existing = map.get(catName);
        existing.count += 1;
      }
    });
    return Array.from(map.values());
  }, []);

  // Filtered products
  const filteredProducts = useMemo(() => {
    if (!showSearch || !searchTerm.trim()) return [];
    const query = searchTerm.toLowerCase().trim();

    return (Array.isArray(products) ? products : []).filter((product) => {
      const nameMatch = product?.name?.toLowerCase().includes(query);
      const categoryMatch = product?.category?.name
        ?.toLowerCase()
        .includes(query);
      return Boolean(nameMatch || categoryMatch);
    });
  }, [showSearch, searchTerm]);

  // Easy exit back to full home feed
  const handleResetToHome = () => {
    setSearchTerm("");
    setIsSearchFocused(false);
    setIsSearchStudioOpen(false);
    setIsCategorySheetOpen(false);
  };

  const handleProductPick = (product) => {
    setSearchTerm(product.name);
    setIsSearchFocused(false);
    setIsSearchStudioOpen(false);
    if (typeof onSelectProduct === "function") {
      onSelectProduct(product);
    }
  };

  const handleCategoryPick = (categoryName) => {
    setSearchTerm(categoryName);
    setIsCategorySheetOpen(false);
    if (typeof onSelectCategory === "function") {
      onSelectCategory(categoryName);
    }
  };

  const showTopDropdown =
    isSearchFocused && !isSearchStudioOpen && searchTerm.trim().length > 0;

  const isHomeActive =
    pathname === "/" && !isSearchStudioOpen && !isCategorySheetOpen;
  const isSearchActive = isSearchStudioOpen;
  const isCategoriesActive =
    isCategorySheetOpen ||
    (pathname?.startsWith("/categories") && !isSearchStudioOpen);
  const isAccountActive =
    pathname?.startsWith("/account") &&
    !isSearchStudioOpen &&
    !isCategorySheetOpen;

  const navItemClass = (active) =>
    `group relative flex flex-col items-center justify-center gap-0.5 h-12 rounded-full transition-all duration-200 active:scale-95 cursor-pointer ${active
      ? "bg-emerald-600 text-white shadow-sm shadow-emerald-600/30 font-semibold"
      : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
    }`;

  return (
    <>
      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-3.5">
          {/* TOP ROW */}
          <div className="flex items-center justify-between gap-3">
            {/* BRAND + HYPER-LOCAL DELIVERY ANCHOR */}
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href="/"
                onClick={handleResetToHome}
                aria-label="OG Home"
                className="w-11 h-11 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-600 to-green-700 flex items-center justify-center shadow-sm shadow-emerald-600/20 hover:brightness-105 active:scale-95 transition"
              >
                <span className="text-white font-extrabold text-base tracking-tight">
                  OG
                </span>
              </Link>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-1.5 py-0.5 rounded-md inline-flex items-center gap-1">
                    <Zap size={10} className="fill-emerald-600 text-emerald-600" />
                    {deliveryEta}
                  </span>
                </div>

                <div className="flex items-center gap-1 mt-0.5">
                  <MapPin size={14} className="text-emerald-600 shrink-0" />
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {deliveryLocation}
                  </p>
                </div>
              </div>
            </div>

            {/* CART ACTION BUTTON */}
            <button
              type="button"
              onClick={onOpen}
              aria-label={`Open cart with ${cartCount} items`}
              className="group relative h-11 px-3.5 rounded-2xl border border-slate-200 bg-slate-50/90 hover:bg-emerald-50/60 hover:border-emerald-300 flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingCart
                size={19}
                className="text-slate-800 group-hover:text-emerald-700 transition-colors"
              />
              <span className="hidden sm:inline text-sm font-semibold text-slate-800 group-hover:text-emerald-800">
                Cart
              </span>

              {cartCount > 0 ? (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
                  {cartCount}
                </span>
              ) : (
                <span className="hidden md:inline text-xs font-medium text-slate-400">
                  Empty
                </span>
              )}
            </button>
          </div>

          {/* SEARCH BAR + LIVE RESULTS */}
          {showSearch && (
            <div ref={dropdownRef} className="mt-3.5 relative">
              <div className="relative flex items-center">
                {searchTerm.trim().length > 0 ? (
                  <button
                    type="button"
                    onClick={handleResetToHome}
                    aria-label="Back to all items"
                    className="absolute left-3 w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 flex items-center justify-center transition cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                  </button>
                ) : (
                  <Search
                    size={18}
                    className={`absolute left-4 pointer-events-none transition-colors ${isSearchFocused ? "text-emerald-600" : "text-slate-400"
                      }`}
                  />
                )}

                <input
                  ref={topSearchInputRef}
                  type="text"
                  value={searchTerm}
                  onFocus={() => setIsSearchFocused(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsSearchFocused(true);
                  }}
                  placeholder={
                    searchTerm
                      ? "Search daily essentials..."
                      : `Search "${placeholder}"`
                  }
                  aria-label="Search products"
                  className="w-full h-12 rounded-2xl border border-slate-200 bg-slate-50/80 pl-12 pr-10 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 transition-all"
                />

                {searchTerm && (
                  <button
                    type="button"
                    onClick={handleResetToHome}
                    aria-label="Clear search and return to home"
                    className="absolute right-3 w-7 h-7 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-700 transition cursor-pointer"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              {/* ACTIVE FILTER ESCAPE BAR (SO USER NEVER FEELS STUCK ON HOME) */}
              {searchTerm.trim().length > 0 && !isSearchStudioOpen && (
                <div className="mt-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80">
                  <p className="text-xs text-slate-700 truncate">
                    Showing results for{" "}
                    <span className="font-bold text-emerald-800">
                      &ldquo;{searchTerm}&rdquo;
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={handleResetToHome}
                    className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-white px-2.5 py-1 rounded-lg border border-emerald-200 shadow-2xs active:scale-95 transition cursor-pointer"
                  >
                    <RotateCcw size={12} />
                    All Items
                  </button>
                </div>
              )}

              {/* QUICK TRENDING CHIPS ON FOCUS WHEN EMPTY */}
              {isSearchFocused && !searchTerm.trim() && (
                <div className="mt-2 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 shrink-0">
                    <Sparkles size={12} className="text-amber-500" />
                    Popular:
                  </span>
                  {SUGGESTIONS.slice(0, 4).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchTerm(item);
                        setIsSearchFocused(false);
                      }}
                      className="text-xs font-medium text-slate-700 bg-white hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200/90 hover:border-emerald-200 px-2.5 py-1 rounded-full shrink-0 transition cursor-pointer"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              )}

              {/* TOP SEARCH DROPDOWN WITH DIRECT + ADD */}
              {showTopDropdown && (
                <div className="absolute top-14 left-0 right-0 bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden max-h-80 overflow-y-auto z-50">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => {
                      const price = product?.variants?.[0]?.price;
                      const unit =
                        product?.variants?.[0]?.label ||
                        product?.variants?.[0]?.unit;
                      const imageUrl = product?.images?.[0];
                      const qty = getItemQtyInCart(product);

                      return (
                        <div
                          key={product?._id || product?.id || product?.name}
                          className="flex items-center justify-between gap-3 px-4 py-3 border-b last:border-b-0 border-slate-100 hover:bg-slate-50/80 transition"
                        >
                          <button
                            type="button"
                            onClick={() => handleProductPick(product)}
                            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            {imageUrl ? (
                              <img
                                src={imageUrl}
                                alt={product?.name || "Product"}
                                className="w-12 h-12 rounded-xl object-contain bg-slate-50 p-1 border border-slate-100 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-xl bg-slate-100 shrink-0" />
                            )}

                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-slate-900 truncate">
                                {product?.name}
                              </h3>
                              <div className="flex items-center gap-2 mt-0.5">
                                {price !== undefined && (
                                  <span className="text-xs font-bold text-emerald-700">
                                    ₹{price}
                                  </span>
                                )}
                                {unit && (
                                  <span className="text-[11px] text-slate-500">
                                    • {unit}
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          {/* DIRECT ADD / STEPPER */}
                          {qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => updateProductQuantity(product, 1)}
                              className="shrink-0 h-8 px-3 rounded-xl border border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-bold transition cursor-pointer"
                            >
                              + ADD
                            </button>
                          ) : (
                            <div className="shrink-0 h-8 px-2 rounded-xl bg-emerald-600 text-white flex items-center gap-2 text-xs font-bold">
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductQuantity(product, -1)
                                }
                                className="p-0.5 cursor-pointer"
                              >
                                <Minus size={13} />
                              </button>
                              <span>{qty}</span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateProductQuantity(product, 1)
                                }
                                className="p-0.5 cursor-pointer"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="p-5 text-center">
                      <p className="text-sm font-medium text-slate-700">
                        No products found for &ldquo;{searchTerm}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={handleResetToHome}
                        className="mt-2.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full cursor-pointer"
                      >
                        ← Back to All Products
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* WOW EXPERIENCE: FULL-SCREEN MOBILE SEARCH STUDIO */}
      {isSearchStudioOpen && (
        <div className="fixed inset-0 z-[80] md:hidden bg-white flex flex-col">
          {/* STUDIO TOP BAR WITH INSTANT BACK BUTTON */}
          <div className="px-4 pt-3.5 pb-3 border-b border-slate-200/80 bg-white flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsSearchStudioOpen(false)}
              aria-label="Back to Home"
              className="w-10 h-10 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800 active:scale-95 transition cursor-pointer"
            >
              <ArrowLeft size={19} />
            </button>

            <div className="relative flex-1 flex items-center">
              <Search
                size={17}
                className="absolute left-3.5 text-emerald-600 pointer-events-none"
              />
              <input
                ref={studioInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={`Search "${placeholder}"`}
                className="w-full h-11 rounded-2xl bg-slate-100/90 focus:bg-white border border-transparent focus:border-emerald-500 pl-10 pr-9 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm("");
                    studioInputRef.current?.focus();
                  }}
                  aria-label="Clear query"
                  className="absolute right-2.5 w-6 h-6 rounded-full bg-slate-200/80 flex items-center justify-center text-slate-600 cursor-pointer"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>

          {/* STUDIO CONTENT BODY */}
          <div className="flex-1 overflow-y-auto px-4 py-4 pb-28">
            {!searchTerm.trim() ? (
              <div className="space-y-6">
                {/* TRENDING PICKS */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                    <Sparkles size={13} className="text-amber-500" />
                    Quick Picks in {deliveryLocation}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTIONS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSearchTerm(item)}
                        className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200/70 px-3.5 py-2 rounded-full active:scale-95 transition cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                {/* BROWSE BY CATEGORY INSIDE STUDIO */}
                {categories.length > 0 && (
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                      Browse Aisles
                    </p>
                    <div className="grid grid-cols-3 gap-2.5">
                      {categories.map((cat) => (
                        <button
                          key={cat.name}
                          type="button"
                          onClick={() => setSearchTerm(cat.name)}
                          className="flex flex-col items-center text-center p-3 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-200 active:scale-95 transition cursor-pointer"
                        >
                          {cat.image ? (
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="w-12 h-12 object-contain mb-1.5"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 font-bold text-sm flex items-center justify-center mb-1.5">
                              {cat.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span className="text-xs font-semibold text-slate-800 line-clamp-1">
                            {cat.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : filteredProducts.length > 0 ? (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-slate-500">
                    {filteredProducts.length} items found
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchTerm("")}
                    className="text-xs font-bold text-emerald-700 cursor-pointer"
                  >
                    Clear search
                  </button>
                </div>

                <div className="space-y-2.5">
                  {filteredProducts.map((product) => {
                    const price = product?.variants?.[0]?.price;
                    const unit =
                      product?.variants?.[0]?.label ||
                      product?.variants?.[0]?.unit;
                    const imageUrl = product?.images?.[0];
                    const qty = getItemQtyInCart(product);

                    return (
                      <div
                        key={product?._id || product?.id || product?.name}
                        className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-2xs"
                      >
                        <button
                          type="button"
                          onClick={() => handleProductPick(product)}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={product?.name || "Product"}
                              className="w-14 h-14 rounded-xl object-contain bg-slate-50 p-1 border border-slate-100 shrink-0"
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl bg-slate-100 shrink-0" />
                          )}

                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 line-clamp-1">
                              {product?.name}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {unit || product?.category?.name}
                            </p>
                            {price !== undefined && (
                              <p className="text-sm font-extrabold text-emerald-700 mt-1">
                                ₹{price}
                              </p>
                            )}
                          </div>
                        </button>

                        {/* INSTANT + ADD BUTTON */}
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateProductQuantity(product, 1)}
                            className="shrink-0 h-9 px-4 rounded-xl border border-emerald-600 bg-emerald-50/50 text-emerald-700 hover:bg-emerald-600 hover:text-white text-xs font-extrabold tracking-wide active:scale-95 transition cursor-pointer"
                          >
                            + ADD
                          </button>
                        ) : (
                          <div className="shrink-0 h-9 px-2.5 rounded-xl bg-emerald-600 text-white flex items-center gap-2.5 text-xs font-extrabold shadow-sm">
                            <button
                              type="button"
                              onClick={() => updateProductQuantity(product, -1)}
                              className="p-0.5 cursor-pointer"
                            >
                              <Minus size={14} />
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              onClick={() => updateProductQuantity(product, 1)}
                              className="p-0.5 cursor-pointer"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* ZERO-RESULT RECOVERY STATE */
              <div className="py-14 px-4 text-center">
                <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Search size={24} />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  No match for &ldquo;{searchTerm}&rdquo;
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  This item isn&apos;t listed right now. You can clear search or jump back to the store.
                </p>
                <div className="mt-5 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      studioInputRef.current?.focus();
                    }}
                    className="px-4 py-2.5 rounded-full bg-slate-100 text-slate-800 text-xs font-bold cursor-pointer"
                  >
                    Try Another Search
                  </button>
                  <button
                    type="button"
                    onClick={handleResetToHome}
                    className="px-4 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    ← Back to Home
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* STICKY CART BAR INSIDE SEARCH STUDIO WHEN ITEMS ARE ADDED */}
          {cartCount > 0 && (
            <div className="p-4 border-t border-slate-200 bg-white pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => {
                  setIsSearchStudioOpen(false);
                  onOpen();
                }}
                className="w-full h-12 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 flex items-center justify-between font-bold text-sm shadow-lg shadow-emerald-600/25 active:scale-[0.99] transition cursor-pointer"
              >
                <span>
                  {cartCount} {cartCount === 1 ? "Item" : "Items"} in Cart
                </span>
                <span className="inline-flex items-center gap-1">
                  View Cart →
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* FLOATING CATEGORY POPOVER ABOVE DOCK */}
      {isCategorySheetOpen && (
        <div
          className="fixed inset-0 z-[55] md:hidden bg-slate-950/35 backdrop-blur-xs flex flex-col justify-end px-4 pb-24"
          onClick={() => setIsCategorySheetOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md mx-auto rounded-3xl bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,0.22)] border border-slate-200/90"
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Shop by Category
                </h3>
                <p className="text-[11px] text-slate-500">
                  Tap a category for instant items
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCategorySheetOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>

            {categories.length > 0 ? (
              <div className="grid grid-cols-3 gap-2.5 max-h-64 overflow-y-auto">
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => handleCategoryPick(cat.name)}
                    className="flex flex-col items-center text-center p-2.5 rounded-2xl bg-slate-50 hover:bg-emerald-50 border border-slate-100 hover:border-emerald-200 transition active:scale-95 cursor-pointer"
                  >
                    {cat.image ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="w-11 h-11 object-contain mb-1.5"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-xl bg-emerald-100/70 text-emerald-700 font-bold text-sm flex items-center justify-center mb-1.5">
                        {cat.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="text-xs font-semibold text-slate-800 line-clamp-1">
                      {cat.name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {cat.count} items
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">
                No categories available yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* FLOATING ROUND MOBILE BOTTOM DOCK */}
      <div className="fixed bottom-4 inset-x-0 md:hidden z-[70] px-4 pb-[env(safe-area-inset-bottom)] pointer-events-none">
        <nav
          aria-label="Mobile Bottom Navigation"
          className="pointer-events-auto mx-auto max-w-md rounded-full bg-white/95 backdrop-blur-xl border border-slate-200/90 p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.14),0_2px_8px_rgba(15,23,42,0.06)]"
        >
          <div className="grid grid-cols-4 items-center gap-1">
            {/* HOME (ALWAYS RESETS FILTERS & RETURNS TO FULL FEED) */}
            <Link
              href="/"
              onClick={handleResetToHome}
              className={navItemClass(isHomeActive)}
            >
              <House size={19} strokeWidth={isHomeActive ? 2.4 : 2} />
              <span className="text-[10px] leading-none">Home</span>
            </Link>

            {/* SEARCH STUDIO */}
            <button
              type="button"
              onClick={() => {
                setIsCategorySheetOpen(false);
                setIsSearchStudioOpen(true);
              }}
              className={navItemClass(isSearchActive)}
            >
              <Search size={19} strokeWidth={isSearchActive ? 2.4 : 2} />
              <span className="text-[10px] leading-none">Search</span>
            </button>

            {/* CATEGORIES */}
            <button
              type="button"
              onClick={() => {
                if (typeof onOpenCategories === "function") {
                  onOpenCategories();
                  return;
                }
                setIsSearchStudioOpen(false);
                setIsCategorySheetOpen((prev) => !prev);
              }}
              className={navItemClass(isCategoriesActive)}
            >
              <LayoutGrid
                size={19}
                strokeWidth={isCategoriesActive ? 2.4 : 2}
              />
              <span className="text-[10px] leading-none">Categories</span>
            </button>

            {/* ACCOUNT */}
            {onOpenAccount ? (
              <button
                type="button"
                onClick={() => {
                  setIsSearchStudioOpen(false);
                  setIsCategorySheetOpen(false);
                  onOpenAccount();
                }}
                className={navItemClass(isAccountActive)}
              >
                <User size={19} strokeWidth={isAccountActive ? 2.4 : 2} />
                <span className="text-[10px] leading-none">Account</span>
              </button>
            ) : (
              <Link
                href="/account"
                onClick={() => {
                  setIsSearchStudioOpen(false);
                  setIsCategorySheetOpen(false);
                }}
                className={navItemClass(isAccountActive)}
              >
                <User size={19} strokeWidth={isAccountActive ? 2.4 : 2} />
                <span className="text-[10px] leading-none">Account</span>
              </Link>
            )}
          </div>
        </nav>
      </div>
    </>
  );
}