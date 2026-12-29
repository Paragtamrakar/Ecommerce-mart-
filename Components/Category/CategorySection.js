"use client";

import { useEffect, useRef } from "react";
import categories from "@/data/categories";
import CategoryCard from "./CategoryCard";

export default function CategorySection({ activeSlug, isLoading = false, layout = "scroll" }) {
  const scrollRef = useRef(null);
  const items = isLoading ? Array(7).fill(null) : categories;

  useEffect(() => {
    if (!activeSlug || !scrollRef.current) return;
    scrollRef.current
      .querySelector('[aria-current="page"]')
      ?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeSlug]);

  // home par Blinkit jaisa grid, category pages par pehle jaisi scroll strip
  const layoutClass =
    layout === "grid"
      ? "grid grid-cols-4 justify-items-center gap-x-3 gap-y-4 sm:grid-cols-6 lg:grid-cols-8"
      : "flex items-start gap-3.5 overflow-x-auto scrollbar-hide pb-1.5 -mx-4 px-4 snap-x snap-mandatory";

  return (
    <section aria-label="Browse categories" className="w-full">
      <div ref={scrollRef} className={layoutClass}>
        {items.map((category, i) =>
          isLoading ? (
            <CategoryCard key={i} loading />
          ) : (
            <CategoryCard
              key={category.slug}
              category={category}
              isActive={category.slug === activeSlug}
            />
          )
        )}
      </div>
    </section>
  );
}