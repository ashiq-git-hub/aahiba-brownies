"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { MENU_PRODUCTS } from "@/config/products";
import { EASE_SMOOTH, MOTION_TIMING } from "@/lib/motion";
import { formatINR } from "@/lib/pricing";
import { useBrownieStore } from "@/store/brownieStore";

export function HomepageContent() {
  const addMenuToCart = useBrownieStore((s) => s.addMenuToCart);
  const setCartOpen = useBrownieStore((s) => s.setCartOpen);

  const plainProduct = MENU_PRODUCTS[0];
  const [plainVariantId, setPlainVariantId] = useState(plainProduct.variants[0].id);
  const [plainQty, setPlainQty] = useState(1);
  const [plainAdded, setPlainAdded] = useState(false);

  const [activeVarietyIdx, setActiveVarietyIdx] = useState(0);
  const [selectedVariantByIdx, setSelectedVariantByIdx] = useState<Record<number, string>>({});
  const [qtyByIdx, setQtyByIdx] = useState<Record<number, number>>({});
  const [addedVarietyId, setAddedVarietyId] = useState<string | null>(null);

  const activeProduct = MENU_PRODUCTS[activeVarietyIdx];
  const activeVariantId =
    selectedVariantByIdx[activeVarietyIdx] ?? activeProduct.variants[0].id;
  const activeVariant =
    activeProduct.variants.find((v) => v.id === activeVariantId) ?? activeProduct.variants[0];
  const activeQty = qtyByIdx[activeVarietyIdx] ?? 1;

  const plainVariant =
    plainProduct.variants.find((v) => v.id === plainVariantId) ?? plainProduct.variants[0];

  const handleAddPlain = () => {
    addMenuToCart(plainProduct, plainVariant.id, plainQty);
    setPlainAdded(true);
    setCartOpen(true);
    window.setTimeout(() => setPlainAdded(false), 1800);
  };

  const handleAddActiveVariety = () => {
    addMenuToCart(activeProduct, activeVariant.id, activeQty);
    setAddedVarietyId(activeProduct.id);
    setCartOpen(true);
    window.setTimeout(() => setAddedVarietyId(null), 1800);
  };

  const waHref = `https://wa.me/${BUSINESS_CONFIG.whatsapp.rawDigits}`;

  return (
    <div className="bg-[#f7f3ec] text-[#24150f]">
      {/* 1. EDITORIAL HERO */}
      <section className="mx-auto max-w-6xl px-3.5 pt-6 pb-14 sm:px-6 sm:pt-12 sm:pb-18 lg:px-8 lg:pb-24">
        <div className="grid items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_TIMING.entrance, ease: EASE_SMOOTH }}
            className="space-y-5 sm:space-y-6 lg:col-span-6"
          >
            <div className="inline-flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#24150f]/12 bg-[#fdf2dc]">
                <img
                  src={BUSINESS_CONFIG.logo.src}
                  alt={BUSINESS_CONFIG.logo.alt}
                  className="h-full w-full scale-[1.03] object-cover"
                />
              </div>
              <div className="text-xs">
                <p className="font-semibold tracking-[0.12em] text-[#68432f] uppercase">
                  {BUSINESS_CONFIG.subTagline}
                </p>
                <p className="text-[#a69b90]">
                  {BUSINESS_CONFIG.textureTraits.join(" • ")}
                </p>
              </div>
            </div>

            <h1 className="font-serif text-[clamp(2.25rem,5.8vw,3.75rem)] leading-[1.06] tracking-[-0.02em] text-[#24150f]">
              Fudgy, freshly baked brownies —{" "}
              <span className="italic text-[#68432f]">crafted to savor.</span>
            </h1>

            <p className="max-w-[44ch] text-[clamp(0.9375rem,1.4vw,1rem)] leading-relaxed text-[#68432f]">
              Small-batch cocoa brownies from{" "}
              <span className="font-medium text-[#24150f]">
                {BUSINESS_CONFIG.brandName}
              </span>
              . Delicate crackled crust, dense velvety center, and six handcrafted varieties.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/menu"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#24150f] px-6 py-3 text-sm font-medium text-[#f7f3ec] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#382016] active:scale-[0.98] sm:flex-none"
              >
                Explore Menu
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/studio"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-[#24150f]/15 bg-white/75 px-6 py-3 text-sm font-medium text-[#24150f] transition-all duration-200 hover:bg-white active:scale-[0.98] sm:flex-none"
              >
                <Sparkles className="h-4 w-4 text-[#b98b59]" />
                Customize in 3D
              </Link>
            </div>
          </motion.div>

          {/* Hero Product Photography */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION_TIMING.entrance,
              delay: 0.08,
              ease: EASE_SMOOTH,
            }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-2xl bg-[#efe7dc] shadow-[0_24px_60px_-16px_rgba(36,21,15,0.16)]">
              <img
                src="/images/brownie-pour-dark.jpg"
                alt="Stacked Aahiba fudge brownies with rich dark chocolate ganache pour"
                className="aspect-[4/4.3] w-full object-cover transition-transform duration-700 hover:scale-[1.02] sm:aspect-[4/4.5]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-gradient-to-t from-[#1b0e09]/85 via-[#1b0e09]/45 to-transparent px-4 pt-12 pb-4 sm:px-6 sm:pb-5">
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold tracking-[0.14em] text-[#d9c19b] uppercase">
                    {BUSINESS_CONFIG.brandName}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#f7f3ec]/85">
                    {BUSINESS_CONFIG.tagline} • 6 Varieties
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className="block text-[10px] font-medium tracking-[0.14em] text-[#d9c19b]/90 uppercase">
                    Starting From
                  </span>
                  <span className="font-serif text-2xl leading-none text-[#f7f3ec] tabular-nums">
                    ₹40
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. EDITORIAL SPOTLIGHT — CLASSIC PLAIN BROWNIE */}
      <section className="border-y border-[#24150f]/8 bg-[#efe7dc] py-14 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-3.5 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="overflow-hidden rounded-2xl bg-[#f7f3ec] shadow-md lg:col-span-6">
            <img
              src="/images/brownie-crinkle-flatlay.jpg"
              alt="Overhead view of Aahiba signature crinkle-crust Plain Brownies"
              className="aspect-[4/3.4] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
            />
          </div>

          <div className="space-y-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#24150f]/10 pb-3">
              <span className="text-[11px] font-semibold tracking-[0.14em] text-[#68432f] uppercase">
                Signature Batch • Official Stall Rate
              </span>
              <span className="text-xs font-medium text-[#b98b59]">Intro Offer</span>
            </div>

            <h2 className="font-serif text-[clamp(2rem,4.5vw,3rem)] leading-[1.1] tracking-tight text-[#24150f]">
              {plainProduct.name}
            </h2>
            <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#68432f]">
              {plainProduct.description}
            </p>

            {/* Pack Size Selector */}
            <div className="grid max-w-md grid-cols-1 gap-2.5 pt-1 min-[360px]:grid-cols-2">
              {plainProduct.variants.map((v) => {
                const active = v.id === plainVariant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setPlainVariantId(v.id)}
                    className={`min-h-[56px] rounded-xl border px-3.5 py-3 text-left transition-all duration-200 ${
                      active
                        ? "border-[#24150f] bg-[#f7f3ec] shadow-xs"
                        : "border-[#24150f]/12 bg-white/55 hover:bg-white/85"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs font-semibold text-[#24150f]">
                        {v.weightOrCount}
                      </span>
                      <span className="font-serif text-2xl text-[#24150f] tabular-nums">
                        {formatINR(v.price)}
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[11px] text-[#68432f]">
                      {v.promoLabel ? `${v.label} • ${v.promoLabel}` : v.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center rounded-full border border-[#24150f]/12 bg-[#f7f3ec] p-0.5">
                <button
                  type="button"
                  aria-label="Decrease plain brownie quantity"
                  onClick={() => setPlainQty((q) => Math.max(1, q - 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white sm:h-9 sm:w-9"
                >
                  <Minus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </button>
                <span className="min-w-8 text-center text-sm font-semibold tabular-nums">
                  {plainQty}
                </span>
                <button
                  type="button"
                  aria-label="Increase plain brownie quantity"
                  onClick={() => setPlainQty((q) => Math.min(50, q + 1))}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white sm:h-9 sm:w-9"
                >
                  <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddPlain}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#24150f] px-6 py-3 text-sm font-medium text-[#f7f3ec] shadow-xs transition-all duration-200 hover:bg-[#382016] active:scale-[0.98] sm:flex-none"
              >
                {plainAdded ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    Add • {formatINR(plainVariant.price * plainQty)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE SIX-VARIETY EDITORIAL GALLERY */}
      <section className="mx-auto max-w-6xl px-3.5 py-16 sm:px-6 sm:py-22 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#68432f] uppercase">
              Curated Collection
            </p>
            <h2 className="mt-1 font-serif text-[clamp(2rem,4.5vw,3rem)] tracking-tight text-[#24150f]">
              Six Handcrafted Varieties
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#24150f] transition-colors hover:text-[#68432f]"
          >
            View full menu
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Live Crossfading Editorial Image */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="relative overflow-hidden rounded-2xl bg-[#efe7dc] shadow-[0_20px_50px_-15px_rgba(36,21,15,0.14)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeProduct.id}
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  initial={{ opacity: 0.4, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.4 }}
                  transition={{ duration: MOTION_TIMING.hover, ease: EASE_SMOOTH }}
                  className="aspect-[16/11] w-full object-cover sm:aspect-[4/4.4]"
                />
              </AnimatePresence>

              <div className="glass-light absolute right-3 bottom-3 left-3 rounded-xl px-3.5 py-2.5 sm:right-4 sm:bottom-4 sm:left-4 sm:px-4 sm:py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate font-serif text-lg text-[#24150f] sm:text-xl">
                    {activeProduct.name}
                  </p>
                  <span className="shrink-0 text-sm font-semibold text-[#24150f] tabular-nums">
                    {formatINR(activeVariant.price)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#68432f]">{activeProduct.tagline}</p>
              </div>
            </div>
          </div>

          {/* Interactive Hairline-Divided Variety List */}
          <div className="divide-y divide-[#24150f]/10 border-y border-[#24150f]/10 lg:col-span-7">
            {MENU_PRODUCTS.map((product, idx) => {
              const isSelected = idx === activeVarietyIdx;
              const vId = selectedVariantByIdx[idx] ?? product.variants[0].id;
              const variant =
                product.variants.find((v) => v.id === vId) ?? product.variants[0];
              const isAdded = addedVarietyId === product.id;

              return (
                <div
                  key={product.id}
                  className={`transition-colors duration-200 ${
                    isSelected ? "bg-[#efe7dc]/55" : "hover:bg-[#efe7dc]/30"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveVarietyIdx(idx)}
                    className="flex min-h-[64px] w-full items-center justify-between gap-3 px-3 py-4 text-left sm:px-5 sm:py-5"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="shrink-0 text-xs font-medium text-[#a69b90] tabular-nums">
                          0{idx + 1}
                        </span>
                        <h3 className="truncate font-serif text-[clamp(1.35rem,3.5vw,1.75rem)] text-[#24150f]">
                          {product.name}
                        </h3>
                      </div>
                      <p className="mt-0.5 pl-6 text-xs text-[#68432f]">{product.tagline}</p>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="font-serif text-xl text-[#24150f] tabular-nums sm:text-2xl">
                        {formatINR(variant.price)}
                      </span>
                      <span className="block text-[11px] text-[#a69b90]">
                        {variant.weightOrCount}
                      </span>
                    </div>
                  </button>

                  <AnimatePresence initial={false}>
                    {isSelected && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: MOTION_TIMING.drawer, ease: EASE_SMOOTH }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 px-3 pb-5 sm:px-5 sm:pl-12">
                          <p className="max-w-[52ch] text-sm leading-relaxed text-[#68432f]">
                            {product.description}
                          </p>

                          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                            {/* Pack Size Segmented Pill */}
                            <div className="inline-flex w-full rounded-full bg-white/85 p-1 shadow-2xs sm:w-auto">
                              {product.variants.map((v) => (
                                <button
                                  key={v.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedVariantByIdx((s) => ({
                                      ...s,
                                      [idx]: v.id,
                                    }))
                                  }
                                  className={`min-h-[38px] flex-1 rounded-full px-3 py-1.5 text-xs font-medium transition-colors sm:flex-none ${
                                    v.id === variant.id
                                      ? "bg-[#24150f] text-[#f7f3ec]"
                                      : "text-[#68432f] hover:text-[#24150f]"
                                  }`}
                                >
                                  {v.weightOrCount} • {formatINR(v.price)}
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <div className="inline-flex items-center rounded-full border border-[#24150f]/12 bg-white/85 p-0.5">
                                <button
                                  type="button"
                                  aria-label="Decrease quantity"
                                  onClick={() =>
                                    setQtyByIdx((q) => ({
                                      ...q,
                                      [idx]: Math.max(1, (q[idx] ?? 1) - 1),
                                    }))
                                  }
                                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#382016] hover:bg-[#efe7dc] sm:h-8 sm:w-8"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="min-w-6 text-center text-xs font-semibold tabular-nums">
                                  {activeQty}
                                </span>
                                <button
                                  type="button"
                                  aria-label="Increase quantity"
                                  onClick={() =>
                                    setQtyByIdx((q) => ({
                                      ...q,
                                      [idx]: Math.min(50, (q[idx] ?? 1) + 1),
                                    }))
                                  }
                                  className="flex h-10 w-10 items-center justify-center rounded-full text-[#382016] hover:bg-[#efe7dc] sm:h-8 sm:w-8"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={handleAddActiveVariety}
                                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#24150f] px-4 py-2 text-xs font-medium text-[#f7f3ec] transition-all duration-200 hover:bg-[#382016] active:scale-[0.97] sm:min-h-[38px] sm:flex-none"
                              >
                                {isAdded ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    Added
                                  </>
                                ) : (
                                  <>Add • {formatINR(variant.price * activeQty)}</>
                                )}
                              </button>

                              <Link
                                href={`/studio?variety=${product.varietyId}`}
                                className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-[#24150f]/15 bg-white/85 px-3.5 py-2 text-xs font-medium text-[#24150f] transition-colors hover:bg-white sm:min-h-[38px]"
                              >
                                <Sparkles className="h-3.5 w-3.5 text-[#b98b59]" />
                                Customize
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. ESPRESSO EDITORIAL BAND — OUR STORY & 3D BONUS */}
      <section id="story" className="bg-[#24150f] py-16 text-[#f7f3ec] sm:py-22">
        <div className="mx-auto max-w-6xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
              <img
                src="/images/brownie-tray-fresh.jpg"
                alt="Freshly baked brownie tray from Aahiba Brownies"
                className="aspect-[3/4] w-full rounded-2xl object-cover"
              />
              <img
                src="/images/brownie-pour-spoon.jpg"
                alt="Rich chocolate sauce poured over homemade brownies"
                className="mt-6 aspect-[3/4] w-full rounded-2xl object-cover sm:mt-8"
              />
            </div>

            <div className="space-y-6 lg:col-span-7">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#d9c19b] uppercase">
                Our Story • {BUSINESS_CONFIG.subTagline}
              </p>
              <h2 className="font-serif text-[clamp(2rem,4.5vw,3rem)] leading-[1.1] tracking-tight">
                Baked in small batches with pure cocoa &amp; care.
              </h2>
              <p className="max-w-[50ch] text-[15px] leading-relaxed text-[#d9c19b]/85">
                Every tray at {BUSINESS_CONFIG.brandName} balances a delicate crackled crust
                with a dense, soft fudgy crumb. Want to personalize a batch? Launch our 3D
                customizer to layer Oreo, KitKat, nuts, or caramel drizzle before you order.
              </p>

              <div className="grid gap-x-8 gap-y-4 border-t border-white/12 pt-6 sm:grid-cols-2">
                {BUSINESS_CONFIG.brandPillars.map((pillar) => (
                  <div key={pillar.title}>
                    <h3 className="text-sm font-semibold text-[#f7f3ec]">{pillar.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#a69b90]">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/studio"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#f7f3ec] px-6 py-3 text-sm font-medium text-[#24150f] transition-all duration-200 hover:bg-[#efe7dc] active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4 text-[#b98b59]" />
                  Open 3D Customizer
                </Link>
                <Link
                  href="/menu"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-[#f7f3ec] transition-colors hover:bg-white/10"
                >
                  Browse Menu
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. STALL & DIRECT WHATSAPP ORDERING */}
      <section className="bg-[#efe7dc] py-14">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-3.5 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#68432f] uppercase">
              Direct Ordering
            </p>
            <h2 className="font-serif text-[clamp(1.75rem,3.5vw,2.25rem)] text-[#24150f]">
              Order directly on WhatsApp.
            </h2>
            <p className="flex items-start gap-2 text-sm text-[#68432f]">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b98b59]" />
              <span>
                {BUSINESS_CONFIG.stallDetails.pickupLocationLabel ??
                  BUSINESS_CONFIG.stallDetails.fallbackLocationNote}
              </span>
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-3 md:w-auto">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full border border-[#24150f]/15 bg-white/85 px-5 py-3 text-sm font-medium text-[#24150f] transition-colors hover:bg-white md:flex-none"
            >
              <MessageCircle className="h-4 w-4 text-[#16a34a]" />
              {BUSINESS_CONFIG.whatsapp.displayNumber}
            </a>

            <Link
              href="/checkout"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#24150f] px-5 py-3 text-sm font-medium text-[#f7f3ec] transition-colors hover:bg-[#382016] md:flex-none"
            >
              Review Order Bag
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
