"use client";

import { useState } from "react";
import Navbar from "@/Components/Navbar";
import CategorySection from "@/Components/Category/CategorySection";
import ProductCard from "@/Components/Product/ProductCard";
import products from "@/data/products";
import CartModal from "@/Components/Cart/CartModal";
import FloatingCartBar from "@/Components/Cart/FloatingCartBar";

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showCart, setShowCart] = useState(false);

  const query = searchTerm.trim().toLowerCase();

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      p.category.name.toLowerCase().includes(query)
  );

  const heading = query ? `Search results (${filtered.length})` : "Popular products";

  return (
    <main className="min-h-screen bg-white pb-28 text-[#222222]">
      <Navbar searchTerm={searchTerm} setSearchTerm={setSearchTerm} showSearch={true} />

      <div className="mx-auto max-w-6xl px-4">
        {!query && (
          <section className="mt-5">
            <h2 className="mb-3 text-[20px] font-semibold tracking-tight">Shop by category</h2>
            <CategorySection layout="grid" />
          </section>
        )}

        <section className="mt-7">
          <h2 className="mb-3 text-[20px] font-semibold tracking-tight">{heading}</h2>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="rounded-[14px] bg-[#f7f7f7] p-8 text-center">
              <h3 className="font-semibold">No products found</h3>
              <p className="mt-1 text-sm text-[#6a6a6a]">Try another keyword</p>
            </div>
          )}
        </section>
      </div>

      <FloatingCartBar onOpen={() => setShowCart(true)} />
      <CartModal show={showCart} onClose={() => setShowCart(false)} />
    </main>
  );
}