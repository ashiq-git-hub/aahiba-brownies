/**
 * Authoritative Business & Stall Configuration for Aahiba Brownies.
 *
 * Extracted directly from the official project brand assets:
 * - Official Circular Logo: WhatsApp Image 2026-12-26 at 9.38.22 PM (1).jpeg
 * - Official Price & Brand Flyer: WhatsApp Image 2026-12-26 at 9.38.22 PM.jpeg
 *
 * Any field marked [EDITABLE PLACEHOLDER] was not present in the source assets
 * and should be filled in with actual stall details before production launch.
 */

export const BUSINESS_CONFIG = {
  brandName: "Aahiba Brownies",
  tagline: "Bite into Happiness",
  subTagline: "Homemade With Love",
  textureTraits: ["Soft", "Fudgy", "Delicious"] as const,
  brandPillars: [
    {
      title: "Premium Ingredients",
      detail: "Real cocoa, rich couverture chocolate, and pure butter in every batch.",
    },
    {
      title: "Rich Chocolaty",
      detail: "Deep, balanced dark cocoa richness with a signature crackly top crust.",
    },
    {
      title: "Made With Love",
      detail: "Hand-mixed and small-batch baked in our home kitchen.",
    },
    {
      title: "Freshly Baked",
      detail: "Baked fresh to order for soft, dense, fudgy slices.",
    },
  ] as const,

  currency: {
    code: "INR",
    symbol: "₹",
  },

  /** Official WhatsApp / Contact number from the logo and flyer */
  whatsapp: {
    countryCode: "91", // [VERIFY] Assumed India (+91) based on ₹ INR pricing & 10-digit number
    localNumber: "9994891023",
    displayNumber: "+91 99948 91023",
    rawDigits: "919994891023",
  },

  logo: {
    src: "/images/aahiba-logo.jpg",
    alt: "Aahiba Brownies — Bite into Happiness official logo",
  },

  /**
   * [EDITABLE PLACEHOLDERS]
   * Address, opening hours, and social handles were not provided in the source images.
   * Left intentionally unset (null) so the UI does not fabricate business details.
   */
  stallDetails: {
    pickupLocationLabel: null as string | null, // e.g. "12 Anna Nagar Main Rd, Chennai"
    operatingHoursLabel: null as string | null, // e.g. "Daily, 10:00 AM – 9:00 PM"
    instagramHandle: null as string | null, // e.g. "@aahibabrownies"
    deliveryAvailable: true,
    pickupAvailable: true,
    fallbackLocationNote:
      "Pickup address & delivery radius confirmed directly via WhatsApp (+91 99948 91023) upon order.",
  },
} as const;
