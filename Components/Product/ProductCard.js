"use client";
import { useState } from "react";
import Image from "next/image";
import { addToCart } from "@/lib/cart";

export default function ProductCard({ product }) {
  const variant = product?.variants?.[0];
  const [isAdded, setIsAdded] = useState(false);

  if (!product || !variant) return null;

  const hasValidMrp = typeof variant.mrp === "number" && variant.mrp > 0;
  const discount = hasValidMrp
    ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
    : 0;
  const savings = hasValidMrp ? variant.mrp - variant.price : 0;
  const hasDiscount = discount > 0 && savings > 0;

  const imageSrc =
    Array.isArray(product.images) && product.images.length > 0 && product.images[0]
      ? product.images[0]
      : "/images/placeholder.png";

  const handleAddToCart = () => {
    if (isAdded) return;
    addToCart(product, variant);
    setIsAdded(true);
    // Resets after 1.5s — cart quantity badge handles persistence
    setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E6E1] overflow-hidden flex flex-col group
                    transition-shadow duration-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
      <div className="relative w-full h-36 bg-[#F2F1EE] overflow-hidden flex-shrink-0">
        <Image
          src={imageSrc}
          alt={product.name || "Product image"}
          fill
          className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
        />

        <button
          onClick={handleAddToCart}
          disabled={isAdded}
          aria-label={`Add ${product.name} to cart`}
          className={`absolute bottom-2.5 right-2.5
                     text-xs font-bold px-4 py-1.5 rounded-xl
                     transition-all duration-150
                     ${isAdded
              ? "bg-[#329537] text-white border-[0.75px] border-[#084121] shadow-[1px_1px_0px_#084121] cursor-default scale-100"
              : "bg-white text-[#f9105e] border-[0.75px] border-[#f9105e] shadow-[1px_1px_0px_#f9105e] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
            }`}
        >
          {isAdded ? "✓ Added" : "ADD"}
        </button>
      </div>

      <div className="px-3 pt-2.5 pb-3 flex flex-col gap-0">
        <div className="flex items-center gap-2">
          <span className="inline-flex bg-[#329537] text-white text-[14px] font-bold
                           leading-[16px] rounded-[6px]
                           border-[0.5px] border-[#084121]
                           shadow-[1.5px_1.5px_0px_#761a5b]
                           pt-[4px] pr-[6px] pb-[2px] pl-[6px]">
            ₹{variant.price}
          </span>

          {hasDiscount && (
            <span className="text-[12px] text-[#ACABAB] line-through leading-none font-normal">
              ₹{variant.mrp}
            </span>
          )}
        </div>

        {hasDiscount && (
          <>
            <p className="text-[10px] font-semibold text-[#5FAD7E] mt-1 tracking-wide uppercase">
              ₹{savings} off
            </p>
            <div className="border-t border-dashed border-[#E0E0DD] my-1.5" />
          </>
        )}

        <h3 className={`text-[13px] font-medium text-[#1A1A1A] leading-snug line-clamp-2
                        ${!hasDiscount ? "mt-1.5" : ""}`}>
          {product.name}
        </h3>

        <p className="text-[11px] text-[#ACABAB] mt-0.5 font-normal">
          {variant.label}
        </p>
      </div>
    </div>
  );
}