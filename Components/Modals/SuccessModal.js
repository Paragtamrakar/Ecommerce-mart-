"use client";

import { useEffect, useId, useRef } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1];

export default function SuccessModal({
  isOpen,
  title = "Order placed!",
  description = "Your order has been accepted successfully.",
  buttonText = "Continue",
  autoClose = false,
  autoCloseTime = 2500,
  onClose,
  children, // e.g. order number, items, total
}) {
  const reduceMotion = useReducedMotion();

  const titleId = useId();
  const descId = useId();

  const buttonRef = useRef(null);
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);
  const onCloseRef = useRef(onClose);

  // Keep the latest callback
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Auto close
  useEffect(() => {
    if (!isOpen || !autoClose) return;

    const timer = setTimeout(() => {
      onCloseRef.current?.();
    }, autoCloseTime);

    return () => clearTimeout(timer);
  }, [isOpen, autoClose, autoCloseTime]);

  // Focus, Escape, scroll lock and focus trap
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    buttonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current?.();
      }

      if (e.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

        if (!focusable?.length) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  // Animation helpers
  const transition = (delay, duration = 0.35) =>
    reduceMotion
      ? { duration: 0 }
      : { delay, duration, ease: EASE };

  const fadeUp = (delay) => ({
    initial: { opacity: 0, y: reduceMotion ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: transition(delay),
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
          className="
            fixed inset-0 z-[9999]
            flex flex-col
            bg-white px-6 text-slate-900
            pt-[max(1.5rem,env(safe-area-inset-top))]
            pb-[max(1.5rem,env(safe-area-inset-bottom))]
          "
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        >
          {/* Main content */}
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center text-center">
            {/* Success icon */}
            <div className="relative h-20 w-20">
              {/* Single ripple */}
              {!reduceMotion && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#329537]/40"
                  initial={{ scale: 1, opacity: 0.65 }}
                  animate={{ scale: 1.8, opacity: 0 }}
                  transition={{ delay: 0.15, duration: 0.55, ease: "easeOut" }}
                />
              )}

              {/* Soft green circle */}
              <motion.div
                className="relative flex h-full w-full items-center justify-center rounded-full bg-[#EAF5EB]"
                initial={{
                  scale: reduceMotion ? 1 : 0.75,
                  opacity: reduceMotion ? 1 : 0,
                }}
                animate={{ scale: 1, opacity: 1 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 280, damping: 20, delay: 0.05 }
                }
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-10 w-10 text-[#267D2B]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <motion.path
                    d="M5 12.5 10 17l9-10"
                    initial={{ pathLength: reduceMotion ? 1 : 0 }}
                    animate={{ pathLength: 1 }}
                    transition={transition(0.18, 0.35)}
                  />
                </svg>
              </motion.div>
            </div>

            {/* Heading */}
            <motion.h2
              id={titleId}
              className="mt-7 text-2xl font-semibold tracking-tight"
              {...fadeUp(0.35)}
            >
              {title}
            </motion.h2>

            {/* Description */}
            <motion.p
              id={descId}
              className="mt-2 max-w-[290px] text-sm leading-relaxed text-slate-600"
              {...fadeUp(0.42)}
            >
              {description}
            </motion.p>

            {/* Optional order information */}
            {children && (
              <motion.div className="mt-7 w-full" {...fadeUp(0.48)}>
                {children}
              </motion.div>
            )}
          </div>

          {/* Bottom action */}
          <motion.div className="mx-auto w-full max-w-sm" {...fadeUp(0.55)}>
            <button
              ref={buttonRef}
              type="button"
              onClick={() => onCloseRef.current?.()}
              className="
                w-full rounded-xl
                bg-[#267D2B] py-3.5
                text-sm font-semibold text-white
                transition-transform duration-150
                active:scale-[0.98]
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-[#267D2B]
              "
            >
              {buttonText}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}