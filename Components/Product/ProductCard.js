
"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { addToCart } from "@/lib/cart";

const PLACEHOLDER = "/images/placeholder.png";
const formatPrice = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function ProductCard({ product }) {
  const variant = product?.variants?.[0];
  const [isAdded, setIsAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  if (!product || !variant) return null;

  const isOutOfStock = product.isAvailable === false;
  const hasValidMrp = typeof variant.mrp === "number" && variant.mrp > 0;
  const savings = hasValidMrp ? variant.mrp - variant.price : 0;
  const discount = hasValidMrp ? Math.round((savings / variant.mrp) * 100) : 0;
  const hasDiscount = discount > 0 && savings > 0;
  const showPercentBadge = discount >= 10;

  const imageSrc =
    !imgError && product.images?.[0] ? product.images[0] : PLACEHOLDER;

  const handleAddToCart = () => {
    if (isAdded || isOutOfStock) return;
    addToCart(product, variant);
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    setIsAdded(true);
    timerRef.current = setTimeout(() => setIsAdded(false), 1200);
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-[#EAE8E3] overflow-hidden flex flex-col group
                  transition-all duration-200 hover:border-[#D4D1C9] hover:shadow-[0_4px_14px_rgba(0,0,0,0.05)]
                  ${isOutOfStock ? "opacity-60" : ""}`}
    >
      {/* Clean Neutral Product Stage (Nike rule: let product packaging carry color) */}
      <div className="relative w-full aspect-square bg-[#F8F9FA] overflow-hidden flex-shrink-0">
        {showPercentBadge && !isOutOfStock && (
          <span className="absolute top-2 left-2 z-10 bg-[#2E8B34] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md tracking-tight">
            {discount}% OFF
          </span>
        )}

        <div className="absolute inset-0 p-3 pb-10">
          <div className="relative w-full h-full">
            <Image
              src={imageSrc}
              alt={product.name || "Product image"}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
              onError={() => setImgError(true)}
            />
          </div>
        </div>

        {isOutOfStock ? (
          <span className="absolute bottom-2 right-2 z-10 text-[11px] font-semibold text-[#757575] bg-white border border-[#E0E0DD] px-2.5 py-1.5 rounded-xl">
            Out of stock
          </span>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={isAdded}
            aria-label={`Add ${product.name} to cart`}
            className={`absolute bottom-2 right-2 z-10 min-w-[72px] h-8 text-xs font-bold px-3.5 rounded-xl
                        transition-all duration-150
                        ${
                          isAdded
                            ? "bg-[#2E8B34] text-white border border-[#084121] cursor-default"
                            : "bg-white text-[#F9105E] border border-[#F9105E] shadow-[1px_1px_0px_#F9105E] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
                        }`}
          >
            {isAdded ? "✓ Added" : "ADD"}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-3 pt-2.5 pb-3 flex flex-col flex-1">
        <div className="flex items-baseline gap-1.5">
          <span className="inline-flex bg-[#2E8B34] text-white text-[13px] font-bold leading-none rounded-[6px] px-1.5 py-1">
            {formatPrice(variant.price)}
          </span>

          {hasDiscount && (
            <span className="text-[11px] text-[#9E9E9E] line-through">
              {formatPrice(variant.mrp)}
            </span>
          )}
        </div>

        <div className="h-4 mt-1 border-b border-dashed border-[#EBEAE6]">
          {hasDiscount && (
            <p className="text-[10px] font-semibold text-[#2E8B34] uppercase tracking-wide">
              Save {formatPrice(savings)}
            </p>
          )}
        </div>

        <h3 className="text-[13px] font-medium text-[#111111] leading-snug line-clamp-2 min-h-[2.3rem] mt-1.5">
          {product.name}
        </h3>

        <p className="text-[11px] text-[#757575] mt-auto pt-1">
          {variant.label}
        </p>
      </div>
    </div>
  );
}