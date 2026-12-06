"use client";

import { useEffect, useRef, useState } from "react";
import SuccessModal from "../Modals/SuccessModal";

// ─── Config ──────────────────────────────────────────────────────────
// Delivery charge abhi 0 hai (free). Jab charge decide ho, to yahan badal do:
// DELIVERY_FEE = 20 aur FREE_DELIVERY_AT = 299 ka matlab: ₹299 se kam pe ₹20 lagega.
const DELIVERY_FEE = 20;
const FREE_DELIVERY_AT = 199;
const MAX_QTY = 10;

const formatPrice = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

// localStorage kharab ho to bhi app crash na ho
const readJSON = (key, fallback) => {
    try {
        const v = JSON.parse(localStorage.getItem(key));
        return v ?? fallback;
    } catch {
        return fallback;
    }
};
const readCart = () => {
    const data = readJSON("cart", []);
    return Array.isArray(data) ? data : [];
};

export default function CartModal({ show, onClose }) {
    const [userDetails, setUserDetails] = useState({
        name: "",
        phone: "",
        address: "",
    });
    const [errors, setErrors] = useState({});
    const [showSuccess, setShowSuccess] = useState(false);
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [cart, setCart] = useState([]);

    const phoneRef = useRef(null);
    const addressRef = useRef(null);

    // Modal khulte hi cart + pichli baar ki details load karo
    useEffect(() => {
        if (!show) return;
        setCart(readCart());
        const saved = readJSON("customer", {});
        setUserDetails((prev) => ({
            name: saved.name || prev.name,
            phone: saved.phone || prev.phone,
            address: saved.address || prev.address,
        }));
        setErrors({});
    }, [show]);

    // Background scroll band + Escape se close
    useEffect(() => {
        if (!show) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const onKey = (e) => e.key === "Escape" && onClose();
        window.addEventListener("keydown", onKey);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKey);
        };
    }, [show, onClose]);

    // ─── Cart actions ────────────────────────────────────────────────
    const saveCart = (updated) => {
        localStorage.setItem("cart", JSON.stringify(updated));
        setCart(updated);
        window.dispatchEvent(new Event("cartUpdated"));
    };

    const increaseQty = (id) => {
        saveCart(
            cart.map((item) =>
                item._id === id && item.quantity < MAX_QTY
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    };

    const decreaseQty = (id) => {
        saveCart(
            cart
                .map((item) =>
                    item._id === id ? { ...item, quantity: item.quantity - 1 } : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    // ─── Totals ──────────────────────────────────────────────────────
    const itemTotal = cart.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
    );
    // Bachat tabhi dikhegi jab cart item me mrp save ho
    const savings = cart.reduce((sum, item) => {
        const mrp = Number(item.mrp) || 0;
        const price = Number(item.price) || 0;
        return mrp > price ? sum + (mrp - price) * item.quantity : sum;
    }, 0);
    const deliveryFee =
        DELIVERY_FEE > 0 && itemTotal < FREE_DELIVERY_AT ? DELIVERY_FEE : 0;
    const remainingForFree =
        DELIVERY_FEE > 0 ? Math.max(0, FREE_DELIVERY_AT - itemTotal) : 0;
    const toPay = itemTotal + deliveryFee;

    // ─── Validation ──────────────────────────────────────────────────
    const phoneDigits = userDetails.phone.replace(/\D/g, "").slice(-10);

    const validateOrderDetails = () => {
        const e = {};
        if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
            e.phone = "Enter a valid 10-digit mobile number";
        }
        if (userDetails.address.trim().length < 10) {
            e.address = "Add house no., landmark and area so we can find you";
        }
        return e;
    };

    const handlePlaceOrder = async () => {
        if (isPlacingOrder || cart.length === 0) return;

        const found = validateOrderDetails();
        if (Object.keys(found).length > 0) {
            setErrors(found);
            (found.phone ? phoneRef : addressRef).current?.focus();
            return;
        }
        setErrors({});
        setIsPlacingOrder(true);

        try {
            const orderData = {
                user: {
                    name: userDetails.name.trim(),
                    phone: phoneDigits,
                    address: userDetails.address.trim(),
                },
                items: cart.map((item) => ({
                    productId: item._id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                })),
                deliveryFee,
                totalAmount: toPay,
                paymentType: "COD",
            };

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.message || "Could not place the order");
            }

            // Agli baar fir se type na karna pade
            localStorage.setItem(
                "customer",
                JSON.stringify({
                    name: userDetails.name.trim(),
                    phone: phoneDigits,
                    address: userDetails.address.trim(),
                })
            );

            localStorage.removeItem("cart");
            setCart([]);
            window.dispatchEvent(new Event("cartUpdated"));
            setShowSuccess(true);
        } catch (error) {
            console.error(error);
            setErrors({
                form: error.message || "Something went wrong. Please try again.",
            });
        } finally {
            setIsPlacingOrder(false);
        }
    };

    if (!show) return null;

    if (showSuccess) {
        return (
            <SuccessModal
                isOpen={true}
                title="Order Placed!"
                message="We'll call you shortly to confirm. Pay cash when your order arrives."
                buttonText="Continue"
                onClose={() => {
                    setShowSuccess(false);
                    onClose();
                }}
            />
        );
    }

    const inputClass = (hasError) =>
        `w-full border rounded-xl p-3 text-[15px] outline-none transition-colors
         focus:border-green-600 ${hasError ? "border-red-500" : "border-gray-300"}`;

    return (
        <div
            className="fixed inset-0 z-[999] bg-black/40 flex items-end md:items-center justify-center"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Your cart"
                onClick={(e) => e.stopPropagation()}
                className="bg-white w-full md:max-w-md rounded-t-3xl md:rounded-3xl max-h-[88vh] flex flex-col"
            >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b shrink-0">
                    <h2 className="font-bold text-lg">Your Cart</h2>
                    <button
                        onClick={onClose}
                        aria-label="Close cart"
                        className="w-9 h-9 rounded-full hover:bg-gray-100 active:bg-gray-200"
                    >
                        ✕
                    </button>
                </div>

                {cart.length === 0 ? (
                    // Khali cart: agla kadam batao
                    <div className="p-8 text-center">
                        <p className="font-semibold text-gray-800">Your cart is empty</p>
                        <p className="text-sm text-gray-500 mt-1">
                            Add something from the store to get started.
                        </p>
                        <button
                            onClick={onClose}
                            className="mt-4 px-5 py-2.5 rounded-xl bg-green-600 text-white font-semibold"
                        >
                            Browse products
                        </button>
                    </div>
                ) : (
                    <>
                        {/* Scrollable area */}
                        <div className="overflow-y-auto flex-1 p-4 space-y-5">
                            {/* Free delivery nudge (sirf jab delivery charge ho) */}
                            {remainingForFree > 0 && (
                                <div className="rounded-xl bg-green-50 px-3 py-2">
                                    <p className="text-[12px] font-medium text-green-800">
                                        Add {formatPrice(remainingForFree)} more for free delivery
                                    </p>
                                    <div className="h-1 rounded-full bg-green-200 mt-1.5 overflow-hidden">
                                        <div
                                            className="h-full bg-green-600 transition-all duration-500"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    (itemTotal / FREE_DELIVERY_AT) * 100
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Items */}
                            <div className="space-y-4">
                                {cart.map((item) => (
                                    <div
                                        key={item._id}
                                        className="flex justify-between items-center gap-3"
                                    >
                                        <div className="min-w-0">
                                            <h3 className="font-medium text-[14px] leading-snug line-clamp-2">
                                                {item.name}
                                            </h3>
                                            {item.label && (
                                                <p className="text-[12px] text-gray-400">{item.label}</p>
                                            )}
                                            <p className="text-sm text-gray-600 mt-0.5">
                                                {formatPrice(item.price * item.quantity)}
                                                {item.quantity > 1 && (
                                                    <span className="text-gray-400 text-[12px]">
                                                        {" "}({formatPrice(item.price)} each)
                                                    </span>
                                                )}
                                            </p>
                                        </div>

                                        <div className="flex items-center rounded-xl bg-green-600 text-white shrink-0">
                                            <button
                                                onClick={() => decreaseQty(item._id)}
                                                aria-label={`Remove one ${item.name}`}
                                                className="w-9 h-9 text-lg font-bold active:bg-black/10 rounded-l-xl"
                                            >
                                                −
                                            </button>
                                            <span className="min-w-6 text-center text-sm font-bold" aria-live="polite">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => increaseQty(item._id)}
                                                disabled={item.quantity >= MAX_QTY}
                                                aria-label={`Add one more ${item.name}`}
                                                className="w-9 h-9 text-lg font-bold active:bg-black/10 rounded-r-xl disabled:opacity-40"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Bill */}
                            <div className="rounded-xl bg-gray-50 p-3 text-sm space-y-1.5">
                                <div className="flex justify-between text-gray-600">
                                    <span>Item total</span>
                                    <span>{formatPrice(itemTotal)}</span>
                                </div>
                                <div className="flex justify-between text-gray-600">
                                    <span>Delivery</span>
                                    <span className={deliveryFee === 0 ? "text-green-700 font-medium" : ""}>
                                        {deliveryFee === 0 ? "FREE" : formatPrice(deliveryFee)}
                                    </span>
                                </div>
                                {savings > 0 && (
                                    <div className="flex justify-between text-green-700 font-medium">
                                        <span>You save</span>
                                        <span>{formatPrice(savings)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between font-bold text-gray-900 pt-1.5 border-t border-gray-200">
                                    <span>To pay</span>
                                    <span>{formatPrice(toPay)}</span>
                                </div>
                            </div>

                            {/* Delivery details */}
                            <div className="space-y-3">
                                <h3 className="font-semibold text-[15px]">Delivery details</h3>

                                <input
                                    type="text"
                                    placeholder="Your name (optional)"
                                    autoComplete="name"
                                    value={userDetails.name}
                                    onChange={(e) =>
                                        setUserDetails((prev) => ({ ...prev, name: e.target.value }))
                                    }
                                    className={inputClass(false)}
                                />

                                <div>
                                    <input
                                        ref={phoneRef}
                                        type="tel"
                                        inputMode="numeric"
                                        autoComplete="tel"
                                        maxLength={14}
                                        placeholder="Mobile number"
                                        value={userDetails.phone}
                                        onChange={(e) => {
                                            setUserDetails((prev) => ({ ...prev, phone: e.target.value }));
                                            if (errors.phone) setErrors((p) => ({ ...p, phone: null }));
                                        }}
                                        className={inputClass(errors.phone)}
                                    />
                                    {errors.phone && (
                                        <p role="alert" className="text-[12px] text-red-600 mt-1">
                                            {errors.phone}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <textarea
                                        ref={addressRef}
                                        placeholder="Full address (house no., landmark, area)"
                                        autoComplete="street-address"
                                        rows={3}
                                        value={userDetails.address}
                                        onChange={(e) => {
                                            setUserDetails((prev) => ({ ...prev, address: e.target.value }));
                                            if (errors.address) setErrors((p) => ({ ...p, address: null }));
                                        }}
                                        className={inputClass(errors.address)}
                                    />
                                    {errors.address && (
                                        <p role="alert" className="text-[12px] text-red-600 mt-1">
                                            {errors.address}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Payment */}
                            <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-3 py-2.5">
                                <span aria-hidden>💵</span>
                                <p className="text-[13px] text-green-900">
                                    <span className="font-semibold">Cash on Delivery.</span> Pay when your order arrives.
                                </p>
                            </div>
                        </div>

                        {/* Fixed footer: button hamesha dikhta hai */}
                        <div className="border-t p-4 shrink-0">
                            {errors.form && (
                                <p role="alert" className="text-[13px] text-red-600 mb-2 text-center">
                                    {errors.form}
                                </p>
                            )}
                            <button
                                onClick={handlePlaceOrder}
                                disabled={isPlacingOrder}
                                className="w-full bg-green-600 text-white py-3.5 rounded-xl font-semibold
                                           active:bg-green-700 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isPlacingOrder ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Placing order...</span>
                                    </div>
                                ) : (
                                    `Place Order · ${formatPrice(toPay)}`
                                )}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}