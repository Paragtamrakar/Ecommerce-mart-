import { notFound } from "next/navigation";

import products from "@/data/products";
import CategoryView from "./CategoryView";

// ─── CATEGORIES (computed on the server) ────────────────────────────

const getCategories = () => {
  const map = new Map();

  for (const p of products) {
    const c = p.category;
    if (!c?.slug) continue; // guard: product without a category

    if (!map.has(c.slug)) {
      map.set(c.slug, { slug: c.slug, name: c.name });
    }
  }

  return [...map.values()];
};

// ─── STATIC PARAMS ──────────────────────────────────────────────────

export function generateStaticParams() {
  return getCategories().map(({ slug }) => ({ slug }));
}

// ─── SEO ────────────────────────────────────────────────────────────

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = getCategories().find((c) => c.slug === slug);

  if (!category) return { title: "Category not found" };

  const description = `Buy ${category.name} online with fast delivery and the best prices.`;

  return {
    title: category.name, // uses the title template from layout.jsx
    description,
    openGraph: {
      title: category.name,
      description,
      type: "website",
    },
  };
}

// ─── PAGE ───────────────────────────────────────────────────────────

export default async function CategoryPage({ params }) {
  const { slug } = await params;

  const categories = getCategories();
  const category = categories.find((c) => c.slug === slug);

  // Real 404 (correct HTTP status) instead of a soft "not found" panel
  if (!category) notFound();

  // Only this category's products are sent to the browser,
  // not the whole catalog.
  const categoryProducts = products.filter((p) => p.category?.slug === slug);

  return (
    <CategoryView
      slug={slug}
      categoryName={category.name}
      categories={categories}
      products={categoryProducts}
    />
  );
}