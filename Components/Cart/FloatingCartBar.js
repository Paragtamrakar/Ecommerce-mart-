"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

// CartModal wali values se EXACT same rakhna
const DELIVERY_FEE = 20;
const FREE_DELIVERY_AT = 199;

const formatPrice = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// Corrupt/khali localStorage pe app crash na ho
const readCart = () => {
  try {
    const data = JSON.parse(localStorage.getItem("cart"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export default function FloatingCartBar({ onOpen }) {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    const updateCart = () => setCart(readCart());
    updateCart();
    window.addEventListener("cartUpdated", updateCart);
    window.addEventListener("storage", updateCart); // doosre tab me change ho to bhi sync
    return () => {
      window.removeEventListener("cartUpdated", updateCart);
      window.removeEventListener("storage", updateCart);
    };
  }, []);

  const totalItems = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );

  // Bachat: sirf tab dikhegi jab cart item me mrp save ho
  const totalSavings = cart.reduce((sum, item) => {
    const mrp = Number(item.mrp) || 0;
    const price = Number(item.price) || 0;
    return mrp > price ? sum + (mrp - price) * (Number(item.quantity) || 0) : sum;
  }, 0);

  const hasDeliveryFee = DELIVERY_FEE > 0;
  const remaining = Math.max(0, FREE_DELIVERY_AT - totalPrice);
  const progress = Math.min(100, (totalPrice / FREE_DELIVERY_AT) * 100);

  return (
    <AnimatePresence>
      {cart.length > 0 && (
        <motion.button
          type="button"
          onClick={onOpen}
          aria-label={`View cart, ${totalItems} items, ${formatPrice(totalPrice)}`}
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="fixed bottom-20 left-4 right-4 z-50 text-left
                     bg-[#329537] text-white rounded-2xl px-4 pt-2.5 pb-3.5
                     border-[0.5px] border-[#084121]
                     shadow-[2px_2px_0px_#084121]
                     active:shadow-none active:translate-x-[2px] active:translate-y-[2px]
                     transition-[box-shadow,transform] duration-100"
        >
          {/* ── DELIVERY LINE ─────────────────────────────────────────
              Delivery charge hai to "goal-gradient" progress dikhao
              (target paas dikhe to insaan ek item aur jod deta hai).
              Delivery abhi free hai to nudge nahi, seedha free bolo:
              jo pehle se free hai uske liye "aur kharido" kehna
              customer ka bharosa todta hai. */}
          {hasDeliveryFee ? (
            <>
              <p className="text-[11px] font-medium text-green-100 leading-tight">
                {remaining > 0
                  ? `Add ${formatPrice(remaining)} more for free delivery`
                  : "🎉 Free delivery unlocked"}
              </p>
              <div className="h-1 rounded-full bg-white/25 mt-1.5 mb-2.5 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-white"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </div>
            </>
          ) : (
            <p className="text-[11px] font-medium text-green-100 leading-tight mb-2">
              🛵 Free delivery on every order
            </p>
          )}

          <div className="flex items-center justify-between">
            {/* ── LEFT BLOCK ─────────────────────────────────────────── */}
            <div className="flex flex-col gap-0">
              {/* ITEM COUNT: static, koi animation nahi (price hi signal hai) */}
              <p className="text-[11px] text-green-200 font-medium leading-tight">
                {totalItems} {totalItems === 1 ? "item" : "items"} in cart
              </p>

              {/* PRICE: sirf yahi animate hota hai */}
              <div className="h-[26px] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={totalPrice}
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="text-[18px] font-bold leading-[26px] tracking-tight"
                  >
                    {formatPrice(totalPrice)}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* ── RIGHT BLOCK: CTA ───────────────────────────────────── */}
            <div className="flex flex-col items-end gap-0">
              <p className="text-[11px] text-green-200 font-medium leading-tight">
                {totalSavings > 0 ? `You save ${formatPrice(totalSavings)}` : "tap to checkout"}
              </p>
              <p className="text-[15px] font-bold tracking-wide leading-tight">
                View Cart →
              </p>
            </div>
          </div>
        </motion.button>
      )}
    </AnimatePresence>
  );
}