"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, ShoppingBag, Sparkles, X } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { BROWNIE_VARIETY_PRESETS } from "@/config/products";
import { EASE_SMOOTH, MOTION_TIMING, SPRING_TACTILE } from "@/lib/motion";
import { calculateCartTotals } from "@/lib/pricing";
import { useBrownieStore } from "@/store/brownieStore";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu", hasDropdown: true },
  { href: "/studio", label: "Customize" },
  { href: "/#story", label: "Our Story" },
];

export function Navbar() {
  const pathname = usePathname();
  const cart = useBrownieStore((s) => s.cart);
  const setCartOpen = useBrownieStore((s) => s.setCartOpen);

  const [hydrated, setHydrated] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setHydrated(true);
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setDropdownOpen(false);
  }, [pathname]);

  const { totalItems } = hydrated ? calculateCartTotals(cart) : { totalItems: 0 };

  const openDropdown = () => {
    if (dropdownTimerRef.current) window.clearTimeout(dropdownTimerRef.current);
    setDropdownOpen(true);
  };

  const closeDropdownDelayed = () => {
    dropdownTimerRef.current = window.setTimeout(() => setDropdownOpen(false), 140);
  };

  return (
    <div className="sticky top-0 z-50 px-2.5 pt-2.5 sm:px-6 sm:pt-3">
      <motion.header
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: MOTION_TIMING.entrance, ease: EASE_SMOOTH }}
        className={`mx-auto max-w-6xl rounded-2xl transition-all duration-300 ${
          scrolled ? "glass-light-scrolled" : "glass-light"
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-2 px-3 sm:h-15 sm:px-6">
          {/* Official Brand Logo & Fluid Wordmark (fits safely down to 320px) */}
          <Link href="/" className="group flex min-w-0 shrink items-center gap-2 sm:gap-2.5">
            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#24150f]/15 bg-[#fdf2dc] shadow-2xs transition-transform duration-200 group-hover:scale-105">
              <img
                src={BUSINESS_CONFIG.logo.src}
                alt={BUSINESS_CONFIG.logo.alt}
                className="h-full w-full scale-[1.03] object-cover"
              />
            </div>
            <span className="truncate font-serif text-[clamp(1.0625rem,4.4vw,1.5rem)] tracking-tight text-[#24150f]">
              {BUSINESS_CONFIG.brandName}
            </span>
          </Link>

          {/* Desktop / Tablet Landscape Navigation */}
          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Primary navigation"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;

              if (link.hasDropdown) {
                return (
                  <div
                    key={link.href}
                    className="relative"
                    onMouseEnter={openDropdown}
                    onMouseLeave={closeDropdownDelayed}
                  >
                    <Link
                      href={link.href}
                      className={`relative inline-flex min-h-[40px] items-center gap-1 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                        active ? "text-[#24150f]" : "text-[#68432f] hover:text-[#24150f]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={SPRING_TACTILE}
                          className="absolute inset-0 -z-10 rounded-full bg-white/85 shadow-2xs"
                        />
                      )}
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          dropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {dropdownOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: MOTION_TIMING.hover, ease: EASE_SMOOTH }}
                          className="glass-light-scrolled absolute top-full left-0 mt-2.5 w-72 rounded-2xl p-2"
                        >
                          <div className="mb-1 flex items-center justify-between px-2.5 pt-1.5 pb-1">
                            <span className="text-[10px] font-semibold tracking-[0.14em] text-[#68432f] uppercase">
                              All 6 Varieties
                            </span>
                            <Link
                              href="/menu"
                              className="text-[11px] font-medium text-[#24150f] hover:underline"
                            >
                              View Menu
                            </Link>
                          </div>
                          <div className="space-y-0.5">
                            {BROWNIE_VARIETY_PRESETS.map((v) => (
                              <Link
                                key={v.id}
                                href={`/studio?variety=${v.id}`}
                                className="flex min-h-[40px] items-center justify-between rounded-xl px-2.5 py-2 text-xs text-[#24150f] transition-colors hover:bg-white/75"
                              >
                                <span className="font-medium">{v.name}</span>
                                <span className="inline-flex items-center gap-1 text-[11px] text-[#68432f]">
                                  <Sparkles className="h-3 w-3 text-[#b98b59]" />
                                  3D
                                </span>
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                    active ? "text-[#24150f]" : "text-[#68432f] hover:text-[#24150f]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      transition={SPRING_TACTILE}
                      className="absolute inset-0 -z-10 rounded-full bg-white/85 shadow-2xs"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Touch-Friendly Bag Trigger + Mobile Menu Toggle (min 44x44px) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Order bag (${totalItems} items)`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full bg-[#24150f] px-3 text-xs font-medium text-[#f7f3ec] shadow-xs transition-all duration-200 hover:bg-[#382016] active:scale-[0.97] min-[360px]:px-4 md:min-h-[40px]"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden min-[360px]:inline">Bag</span>
              <motion.span
                key={totalItems}
                initial={{ scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: MOTION_TIMING.micro, ease: EASE_SMOOTH }}
                className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d9c19b]/25 px-1 text-[11px] font-semibold tabular-nums"
              >
                {totalItems}
              </motion.span>
            </button>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#24150f]/12 bg-white/80 text-[#24150f] transition-colors hover:bg-white md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer with >= 44px touch rows */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: MOTION_TIMING.drawer, ease: EASE_SMOOTH }}
              className="overflow-hidden border-t border-[#24150f]/8 md:hidden"
            >
              <nav className="flex flex-col gap-1 px-3 py-3" aria-label="Mobile navigation">
                {NAV_LINKS.map((link) => {
                  const active = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={`flex min-h-[44px] items-center rounded-xl px-4 text-sm font-medium transition-colors ${
                        active
                          ? "bg-white/90 text-[#24150f]"
                          : "text-[#68432f] hover:bg-white/55 hover:text-[#24150f]"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </div>
  );
}
