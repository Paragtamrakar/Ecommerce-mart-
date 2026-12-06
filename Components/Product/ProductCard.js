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

  // unmount pe timer saaf, warna state-update warning aati hai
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
    console.log("1) ADD clicked:", { id: product.id, name: product.name, variantId: variant.id });
    console.log("LIVE addToCart code:", addToCart.toString());
    if (isAdded || isOutOfStock) return;
    addToCart(product, variant);
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    setIsAdded(true);
    timerRef.current = setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-[#E8E6E1] overflow-hidden flex flex-col group
                  transition-shadow duration-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]
                  ${isOutOfStock ? "opacity-60" : ""}`}
    >
      <div className="relative w-full h-40 bg-[#F2F1EE] overflow-hidden flex-shrink-0">
        {showPercentBadge && !isOutOfStock && (
          <span className="absolute top-2 left-2 z-10 bg-[#329537] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
            {discount}% OFF
          </span>
        )}

        {/* pb-11: button ke liye jagah, product nahi dhakega */}
        <div className="absolute inset-0 px-3 pt-3 pb-11">
          <Image
            src={imageSrc}
            alt={product.name || "Product image"}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03]"
            onError={() => setImgError(true)}
          />
        </div>

        {isOutOfStock ? (
          <span className="absolute bottom-2.5 right-2.5 z-10 text-[11px] font-semibold text-[#8A8A8A] bg-white/90 border border-[#D5D5D2] px-3 py-2 rounded-xl">
            Out of stock
          </span>
        ) : (
          <button
            onClick={handleAddToCart}
            disabled={isAdded}
            aria-label={`Add ${product.name} to cart`}
            className={`absolute bottom-2.5 right-2.5 z-10
                       min-w-[76px] h-9 text-xs font-bold px-4 rounded-xl
                       transition-all duration-150
                       ${isAdded
                ? "bg-[#329537] text-white border-[0.75px] border-[#084121] shadow-[1px_1px_0px_#084121] cursor-default"
                : "bg-white text-[#f9105e] border-[0.75px] border-[#f9105e] shadow-[1px_1px_0px_#f9105e] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]"
              }`}
          >
            {isAdded ? "✓ Added" : "ADD"}
          </button>
        )}
      </div>

      <div className="px-3 pt-2.5 pb-3 flex flex-col flex-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex bg-[#329537] text-white text-[14px] font-bold
                           leading-[16px] rounded-[6px]
                           border-[0.5px] border-[#084121]
                           shadow-[1.5px_1.5px_0px_#761a5b]
                           pt-[4px] pr-[6px] pb-[2px] pl-[6px]">
            {formatPrice(variant.price)}
          </span>

          {hasDiscount && (
            <span className="text-[12px] text-[#ACABAB] line-through leading-none font-normal">
              {formatPrice(variant.mrp)}
            </span>
          )}
        </div>

        {/* fixed height: discount ho ya na ho, saare cards align rahenge */}
        <div className="h-5 mt-1 border-b border-dashed border-[#E0E0DD]">
          {hasDiscount && (
            <p className="text-[10px] font-semibold text-[#5FAD7E] tracking-wide uppercase">
              {formatPrice(savings)} off
            </p>
          )}
        </div>

        <h3 className="text-[13px] font-medium text-[#1A1A1A] leading-snug line-clamp-2 min-h-[2.5rem] mt-1.5">
          {product.name}
        </h3>

        <p className="text-[11px] text-[#8A8A8A] mt-auto pt-0.5 font-normal">
          {variant.label}
        </p>
      </div>
    </div>
  );
}