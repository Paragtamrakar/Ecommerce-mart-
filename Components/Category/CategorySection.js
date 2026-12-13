"use client";

import { useEffect, useRef } from "react";
import categories from "@/data/categories";
import CategoryCard from "./CategoryCard";


export default function CategorySection({ activeSlug, isLoading = false }) {
  const scrollRef = useRef(null);
  const items = isLoading ? Array(7).fill(null) : categories;

  useEffect(() => {
    if (!activeSlug || !scrollRef.current) return;
    const activeCard = scrollRef.current.querySelector('[aria-current="page"]');
    activeCard?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
  }, [activeSlug]);

  return (
    <section aria-label="Browse categories" className="w-full">
      <div
        ref={scrollRef}
        className="flex items-start gap-3.5 overflow-x-auto scrollbar-hide pb-1.5 -mx-4 px-4 snap-x snap-mandatory "
      >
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