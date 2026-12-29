"use client";
import Link from "next/link";

// phone par 4 cards ek line me fit, badi screen par max 96px
const SIZE = "w-[calc((100vw-68px)/4)] max-w-24 shrink-0 snap-start";

export default function CategoryCard({ category, isActive = false, loading = false }) {
  if (loading) {
    return (
      <div className={`${SIZE} flex flex-col items-center gap-1.5`}>
        <div className="aspect-square w-full animate-pulse rounded-[14px] bg-neutral-100" />
        <div className="h-2 w-2/3 animate-pulse rounded-full bg-neutral-100" />
      </div>
    );
  }

  return (
    <Link
      href={`/category/${category.slug}`}
      aria-current={isActive ? "page" : undefined}
      className={`${SIZE} group flex flex-col items-center gap-1.5 rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20`}
    >
      <div
        className={`aspect-square w-full overflow-hidden rounded-[14px] border-2 bg-[#f7f7f7] p-2 transition duration-150 group-active:scale-95 ${
          isActive ? "border-[#ff385c]" : "border-transparent group-hover:border-[#dddddd]"
        }`}
      >
        <img
          src={category.image}
          alt=""
          loading="lazy"
          draggable={false}
          className="h-full w-full object-contain mix-blend-multiply"
        />
      </div>
      <span
        className={`line-clamp-2 w-full text-center text-[12px] leading-tight text-[#222222] sm:text-[13px] ${
          isActive ? "font-bold" : "font-medium"
        }`}
      >
        {category.name}
      </span>
    </Link>
  );
}