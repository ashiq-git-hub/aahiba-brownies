"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Trash2, X } from "lucide-react";
import { EASE_SMOOTH, MOTION_TIMING } from "@/lib/motion";
import { calculateCartTotals, formatINR, getIngredientById } from "@/lib/pricing";
import { useBrownieStore } from "@/store/brownieStore";

export function CartDrawer() {
  const { cart, isCartOpen, setCartOpen, updateCartQuantity, removeCartItem } =
    useBrownieStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCartOpen, setCartOpen]);

  const items = hydrated ? cart : [];
  const { totalItems, subtotal } = calculateCartTotals(items);

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[70] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_TIMING.drawer, ease: EASE_SMOOTH }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-[#24150f]/35 backdrop-blur-xs"
          />

          <motion.aside
            aria-label="Order bag drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: MOTION_TIMING.drawer, ease: EASE_SMOOTH }}
            className="glass-light relative z-10 flex h-dvh w-full max-w-full flex-col shadow-2xl sm:max-w-md"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#24150f]/10 px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-[#68432f] uppercase">
                  Aahiba Bag
                </p>
                <h2 className="font-serif text-2xl text-[#24150f]">
                  Your Selection ({totalItems})
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close bag drawer"
                onClick={() => setCartOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#24150f]/10 bg-white/75 text-[#24150f] transition-colors hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#efe7dc] text-[#68432f]">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <p className="mt-4 font-serif text-2xl text-[#24150f]">Your bag is empty</p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#68432f]">
                    Explore our freshly baked brownies or craft a custom box in 3D.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-2.5">
                    <Link
                      href="/menu"
                      onClick={() => setCartOpen(false)}
                      className="inline-flex min-h-[44px] items-center rounded-full bg-[#24150f] px-5 py-2.5 text-xs font-medium text-[#f7f3ec] transition-colors hover:bg-[#382016]"
                    >
                      Browse Menu
                    </Link>
                    <Link
                      href="/studio"
                      onClick={() => setCartOpen(false)}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#24150f]/15 bg-white/80 px-5 py-2.5 text-xs font-medium text-[#24150f] hover:bg-white"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#b98b59]" />
                      Customize
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="space-y-3.5">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={item.cartItemId}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: MOTION_TIMING.hover, ease: EASE_SMOOTH }}
                        className="flex gap-3.5 rounded-2xl border border-[#24150f]/8 bg-white/80 p-3.5 shadow-2xs"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-serif text-lg leading-tight text-[#24150f]">
                                {item.name}
                              </p>
                              <p className="text-[11px] font-medium text-[#68432f]">
                                {item.variantLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeCartItem(item.cartItemId)}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#a69b90] transition-colors hover:bg-[#efe7dc] hover:text-[#24150f]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {item.selectedToppingIds.length > 0 && (
                            <p className="mt-1 line-clamp-2 text-[11px] text-[#68432f]">
                              {item.selectedToppingIds
                                .map((id) => getIngredientById(id)?.name ?? id)
                                .join(", ")}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-full border border-[#24150f]/10 bg-[#f7f3ec] p-0.5">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  updateCartQuantity(item.cartItemId, item.quantity - 1)
                                }
                                className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white lg:h-9 lg:w-9"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() =>
                                  updateCartQuantity(item.cartItemId, item.quantity + 1)
                                }
                                className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white lg:h-9 lg:w-9"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="text-sm font-semibold text-[#24150f] tabular-nums">
                              {formatINR(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-[#24150f]/10 bg-white/65 px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6 sm:py-5">
                <div className="mb-3.5 flex items-baseline justify-between">
                  <span className="text-sm text-[#68432f]">Estimated Total</span>
                  <span className="font-serif text-3xl text-[#24150f] tabular-nums">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#24150f] px-6 py-3.5 text-sm font-medium text-[#f7f3ec] shadow-sm transition-all duration-200 hover:bg-[#382016] active:scale-[0.99]"
                >
                  Review &amp; Order via WhatsApp
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
