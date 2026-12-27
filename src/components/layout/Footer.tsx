import React from "react";
import Link from "next/link";
import { MapPin, MessageCircle, Clock } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";

export function Footer() {
  const waHref = `https://wa.me/${BUSINESS_CONFIG.whatsapp.rawDigits}`;

  return (
    <footer className="border-t border-[#24150f]/10 bg-[#24150f] text-[#d9c19b]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-white/20 bg-[#fdf2dc]">
              <img
                src={BUSINESS_CONFIG.logo.src}
                alt={BUSINESS_CONFIG.logo.alt}
                className="h-full w-full scale-[1.03] object-cover"
              />
            </div>
            <div>
              <h3 className="font-serif text-2xl text-[#f7f3ec]">
                {BUSINESS_CONFIG.brandName}
              </h3>
              <p className="text-xs text-[#a69b90]">{BUSINESS_CONFIG.tagline}</p>
            </div>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-[#a69b90]">
            {BUSINESS_CONFIG.subTagline} — {BUSINESS_CONFIG.textureTraits.join(" • ")}.
            Small-batch homemade brownies baked fresh to order.
          </p>
        </div>

        <div>
          <h4 className="mb-3.5 text-[11px] font-semibold tracking-[0.16em] text-[#a69b90] uppercase">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm text-[#efe7dc]">
            <li>
              <Link href="/" className="transition-colors hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/menu" className="transition-colors hover:text-white">
                Brownie Menu
              </Link>
            </li>
            <li>
              <Link href="/studio" className="transition-colors hover:text-white">
                3D Brownie Customizer
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="transition-colors hover:text-white">
                Checkout &amp; WhatsApp Order
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3 text-sm">
          <h4 className="text-[11px] font-semibold tracking-[0.16em] text-[#a69b90] uppercase">
            Stall &amp; Contact
          </h4>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2 text-sm font-medium text-[#f7f3ec] transition-colors hover:bg-white/15"
          >
            <MessageCircle className="h-4 w-4 text-[#4ade80]" />
            {BUSINESS_CONFIG.whatsapp.displayNumber}
          </a>

          <div className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-[#a69b90]">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b98b59]" />
            <span>
              {BUSINESS_CONFIG.stallDetails.pickupLocationLabel ??
                BUSINESS_CONFIG.stallDetails.fallbackLocationNote}
            </span>
          </div>

          {BUSINESS_CONFIG.stallDetails.operatingHoursLabel && (
            <div className="flex items-start gap-2 text-xs text-[#a69b90]">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b98b59]" />
              <span>{BUSINESS_CONFIG.stallDetails.operatingHoursLabel}</span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-[#a69b90]">
        © {new Date().getFullYear()} {BUSINESS_CONFIG.brandName}. Orders are confirmed directly
        on WhatsApp.
      </div>
    </footer>
  );
}
