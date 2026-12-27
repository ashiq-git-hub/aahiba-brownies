"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Minus, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { MENU_PRODUCTS } from "@/config/products";
import { EASE_SMOOTH, MOTION_TIMING } from "@/lib/motion";
import { calculateCartTotals, formatINR } from "@/lib/pricing";
import { useBrownieStore } from "@/store/brownieStore";
import { MenuProduct } from "@/types/brownie";

function MenuProductCard({ product, index }: { product: MenuProduct; index: number }) {
  const addMenuToCart = useBrownieStore((s) => s.addMenuToCart);
  const setCartOpen = useBrownieStore((s) => s.setCartOpen);

  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const handleAdd = () => {
    addMenuToCart(product, selectedVariant.id, qty);
    setAddedFeedback(true);
    setCartOpen(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MOTION_TIMING.entrance,
        delay: Math.min(index * 0.05, 0.25),
        ease: EASE_SMOOTH,
      }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#24150f]/8 bg-white/85 shadow-[0_6px_24px_-8px_rgba(36,21,15,0.08)] transition-shadow duration-300 hover:shadow-[0_14px_34px_-10px_rgba(36,21,15,0.14)]"
    >
      <div className="relative aspect-[16/11] overflow-hidden bg-[#efe7dc]">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {product.badge && (
          <span className="glass-light absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-medium text-[#24150f]">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#68432f] uppercase">
            {product.tagline}
          </p>
          <h2 className="mt-1 font-serif text-[clamp(1.5rem,3.5vw,1.75rem)] leading-tight text-[#24150f]">
            {product.name}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#68432f]">{product.description}</p>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {product.variants.map((v) => {
              const active = v.id === selectedVariant.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={!v.available}
                  onClick={() => setSelectedVariantId(v.id)}
                  className={`min-h-[52px] rounded-xl border p-2.5 text-left transition-all duration-200 ${
                    active
                      ? "border-[#24150f] bg-[#f7f3ec] shadow-2xs"
                      : "border-[#24150f]/10 bg-white hover:border-[#24150f]/25"
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="text-xs font-semibold text-[#24150f]">
                      {v.weightOrCount}
                    </span>
                    <span className="font-serif text-lg text-[#24150f] tabular-nums">
                      {formatINR(v.price)}
                    </span>
                  </div>
                  <span className="mt-0.5 block truncate text-[10px] text-[#68432f]">
                    {v.promoLabel ? `${v.label} • ${v.promoLabel}` : v.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 space-y-3 border-t border-[#24150f]/8 pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center rounded-full border border-[#24150f]/12 bg-[#f7f3ec] p-0.5">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white sm:h-8 sm:w-8"
              >
                <Minus className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
              </button>
              <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQty((q) => Math.min(50, q + 1))}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white sm:h-8 sm:w-8"
              >
                <Plus className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
              </button>
            </div>

            <div className="text-right">
              <span className="block text-[10px] text-[#a69b90]">Subtotal</span>
              <span className="font-serif text-2xl text-[#24150f] tabular-nums">
                {formatINR(selectedVariant.price * qty)}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#24150f] px-4 py-2.5 text-xs font-medium text-[#f7f3ec] transition-all duration-200 hover:bg-[#382016] active:scale-[0.98]"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Order Now
                </>
              )}
            </button>

            <Link
              href={`/studio?variety=${product.varietyId}`}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-[#24150f]/15 bg-[#f7f3ec] px-4 py-2.5 text-xs font-medium text-[#24150f] transition-colors hover:bg-[#efe7dc]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#b98b59]" />
              3D
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

export default function MenuPage() {
  const cart = useBrownieStore((s) => s.cart);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const { totalItems, subtotal } = hydrated
    ? calculateCartTotals(cart)
    : { totalItems: 0, subtotal: 0 };

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#24150f]/10 pb-6 sm:mb-10">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#68432f] uppercase">
            {BUSINESS_CONFIG.brandName}
          </p>
          <h1 className="mt-1 font-serif text-[clamp(2.25rem,5vw,3rem)] tracking-tight text-[#24150f]">
            Brownie Menu
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#68432f]">
            Plain, Nuts, Ragi, Double Chocolate, Triple Chocolate, and Oreo &amp; KitKat.
            Plain Brownie follows official stall rates (₹40 / ₹450); specialty variety prices are
            editable placeholders.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/studio"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#24150f]/15 bg-white/80 px-4 py-2.5 text-xs font-medium text-[#24150f] transition-colors hover:bg-white"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#b98b59]" />
            Customize Your Own Brownie
          </Link>

          {totalItems > 0 && (
            <Link
              href="/checkout"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#24150f] px-5 py-2.5 text-xs font-medium text-[#f7f3ec] hover:bg-[#382016]"
            >
              Checkout ({totalItems} • {formatINR(subtotal)})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {MENU_PRODUCTS.map((product, idx) => (
          <MenuProductCard key={product.id} product={product} index={idx} />
        ))}
      </div>
    </div>
  );
}
