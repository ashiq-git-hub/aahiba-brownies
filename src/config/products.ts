import {
  BrownieBaseSize,
  BrownieFinishOption,
  BrownieVarietyPreset,
  MenuProduct,
} from "@/types/brownie";

/**
 * Official base pricing from Aahiba Brownies flyer:
 * - 1 PCS: ₹40
 * - 1/2 KG (Intro Offer): ₹450
 */
export const BROWNIE_BASE_SIZES: BrownieBaseSize[] = [
  {
    id: "1_pcs",
    name: "Single Brownie Piece",
    subtitle: "1 Piece — Soft & Fudgy",
    weightOrCount: "1 PCS",
    price: 40,
    image: "/images/brownie-crinkle-flatlay.jpg",
  },
  {
    id: "half_kg",
    name: "Half-Kilo Brownie Box",
    subtitle: "1/2 KG Freshly Baked Batch",
    weightOrCount: "1/2 KG",
    price: 450,
    promoLabel: "Intro Offer",
    image: "/images/brownie-tray-fresh.jpg",
  },
];

/**
 * Authentic Aahiba Brownie varieties available in the customizer and menu.
 */
export const BROWNIE_VARIETY_PRESETS: BrownieVarietyPreset[] = [
  {
    id: "plain",
    name: "Plain Brownie",
    shortName: "Plain",
    description: "Classic soft & fudgy homemade cocoa brownie with a delicate crackled top.",
    defaultToppings: [],
    baseTintHex: "#ffffff",
    crustTintHex: "#ffffff",
  },
  {
    id: "nuts",
    name: "Nuts Brownie",
    shortName: "Nuts",
    description: "Loaded with roasted sliced almonds and crunchy chopped walnuts.",
    defaultToppings: ["sliced-almonds", "chopped-walnuts"],
    baseTintHex: "#ffffff",
    crustTintHex: "#ffffff",
  },
  {
    id: "ragi",
    name: "Ragi Brownie",
    shortName: "Ragi",
    description: "Wholesome finger-millet chocolate brownie with rich roasted cocoa warmth.",
    defaultToppings: ["chocolate-chips"],
    baseTintHex: "#e8d6c8",
    crustTintHex: "#e0c8b6",
    isRagi: true,
  },
  {
    id: "double-chocolate",
    name: "Double Chocolate Brownie",
    shortName: "Double Choc",
    description: "Rich dark chocolate fudge topped with chocolate chips and silky ganache.",
    defaultToppings: ["chocolate-chips", "chocolate-drizzle"],
    baseTintHex: "#f0e2da",
    crustTintHex: "#ebd8ce",
  },
  {
    id: "triple-chocolate",
    name: "Triple Chocolate Brownie",
    shortName: "Triple Choc",
    description: "Dark chocolate base layered with milk chunks, white chocolate & dark drizzle.",
    defaultToppings: ["chocolate-chips", "milk-chocolate", "white-chocolate", "chocolate-drizzle"],
    baseTintHex: "#eadad2",
    crustTintHex: "#e4cfc5",
  },
  {
    id: "oreo-kitkat",
    name: "Oreo & KitKat Brownie",
    shortName: "Oreo & KitKat",
    description: "Topped with crushed Oreo cookies, snapped KitKat wafer fingers & choc drizzle.",
    defaultToppings: ["oreo-cookies", "kitkat-chunks", "chocolate-drizzle"],
    baseTintHex: "#ffffff",
    crustTintHex: "#f5eae2",
  },
];

export const BROWNIE_FINISH_OPTIONS: BrownieFinishOption[] = [
  {
    id: "classic_crinkle",
    name: "Classic Baked",
    description: "Signature thin crackled top crust with soft fudgy crumb.",
    priceDelta: 0,
    roughnessScale: 1.0,
    glossBoost: 0.0,
    crustDarkness: 0.0,
    crumbDensity: 1.0,
  },
  {
    id: "extra_fudgy",
    name: "Extra Fudgy",
    description: "Deeper cocoa bake with a denser, softer chocolate center.",
    priceDelta: 0,
    roughnessScale: 0.94,
    glossBoost: 0.04,
    crustDarkness: 0.1,
    crumbDensity: 0.85,
  },
  {
    id: "double_ganache",
    name: "Ganache Glazed",
    description: "Richer dark chocolate top coat ready for heavy toppings.",
    priceDelta: 0,
    roughnessScale: 0.85,
    glossBoost: 0.08,
    crustDarkness: 0.16,
    crumbDensity: 0.7,
  },
];

/**
 * Full Brownie Varieties Menu.
 * Plain Brownie uses exact flyer prices (1 PCS ₹40, 1/2 KG ₹450 Intro Offer).
 * Specialty variety prices below are editable placeholders (`isPlaceholderPrice: true`)
 * until exact stall prices per variety are confirmed.
 */
export const MENU_PRODUCTS: MenuProduct[] = [
  {
    id: "plain-brownie",
    varietyId: "plain",
    name: "Plain Brownie",
    tagline: "Classic • Soft & Fudgy",
    description:
      "Our signature homemade chocolate brownie with a crisp crackled top and dense, moist cocoa center.",
    image: "/images/brownie-crinkle-flatlay.jpg",
    badge: "Classic • Official Rate",
    presetToppings: [],
    isPlaceholderPrice: false,
    variants: [
      { id: "1_pcs", label: "1 Piece", weightOrCount: "1 PCS", price: 40, available: true },
      {
        id: "half_kg",
        label: "1/2 KG Box",
        weightOrCount: "1/2 KG",
        price: 450,
        promoLabel: "Intro Offer",
        available: true,
      },
    ],
  },
  {
    id: "nuts-brownie",
    varietyId: "nuts",
    name: "Nuts Brownie",
    tagline: "Almonds & Walnuts",
    description:
      "Rich dark cocoa fudge generously topped with toasted sliced almonds and crunchy chopped walnuts.",
    image: "/images/brownie-fudge-stack.jpg",
    badge: "Customer Favorite",
    presetToppings: ["sliced-almonds", "chopped-walnuts"],
    isPlaceholderPrice: true,
    variants: [
      { id: "1_pcs", label: "1 Piece", weightOrCount: "1 PCS", price: 55, available: true },
      { id: "half_kg", label: "1/2 KG Box", weightOrCount: "1/2 KG", price: 540, available: true },
    ],
  },
  {
    id: "ragi-brownie",
    varietyId: "ragi",
    name: "Ragi Brownie",
    tagline: "Wholesome Finger Millet",
    description:
      "Wholesome homemade ragi chocolate brownie baked soft and fudgy with pure cocoa and gentle chocolate chips.",
    image: "/images/brownie-tray-fresh.jpg",
    badge: "Healthy Choice",
    presetToppings: ["chocolate-chips"],
    isPlaceholderPrice: true,
    variants: [
      { id: "1_pcs", label: "1 Piece", weightOrCount: "1 PCS", price: 45, available: true },
      { id: "half_kg", label: "1/2 KG Box", weightOrCount: "1/2 KG", price: 480, available: true },
    ],
  },
  {
    id: "double-chocolate-brownie",
    varietyId: "double-chocolate",
    name: "Double Chocolate Brownie",
    tagline: "Rich Cocoa + Ganache",
    description:
      "Deep dark chocolate brownie loaded with baked chocolate chips and finished with glossy chocolate drizzle.",
    image: "/images/brownie-pour-dark.jpg",
    badge: "Rich & Indulgent",
    presetToppings: ["chocolate-chips", "chocolate-drizzle"],
    isPlaceholderPrice: true,
    variants: [
      { id: "1_pcs", label: "1 Piece", weightOrCount: "1 PCS", price: 55, available: true },
      { id: "half_kg", label: "1/2 KG Box", weightOrCount: "1/2 KG", price: 540, available: true },
    ],
  },
  {
    id: "triple-chocolate-brownie",
    varietyId: "triple-chocolate",
    name: "Triple Chocolate Brownie",
    tagline: "Dark • Milk • White Chocolate",
    description:
      "Three layers of chocolate bliss — dark fudge base topped with milk chocolate chunks, ivory white chocolate & dark drizzle.",
    image: "/images/brownie-pour-spoon.jpg",
    badge: "Signature Indulgence",
    presetToppings: [
      "chocolate-chips",
      "milk-chocolate",
      "white-chocolate",
      "chocolate-drizzle",
    ],
    isPlaceholderPrice: true,
    variants: [
      { id: "1_pcs", label: "1 Piece", weightOrCount: "1 PCS", price: 65, available: true },
      { id: "half_kg", label: "1/2 KG Box", weightOrCount: "1/2 KG", price: 620, available: true },
    ],
  },
  {
    id: "oreo-kitkat-brownie",
    varietyId: "oreo-kitkat",
    name: "Oreo & KitKat Brownie",
    tagline: "Cookies & Crispy Wafer",
    description:
      "Fudgy homemade brownie loaded with crushed Oreo sandwich cookies, crispy KitKat wafer fingers, and chocolate drizzle.",
    image: "/images/brownie-fudge-stack.jpg",
    badge: "Crunch Special",
    presetToppings: ["oreo-cookies", "kitkat-chunks", "chocolate-drizzle"],
    isPlaceholderPrice: true,
    variants: [
      { id: "1_pcs", label: "1 Piece", weightOrCount: "1 PCS", price: 60, available: true },
      { id: "half_kg", label: "1/2 KG Box", weightOrCount: "1/2 KG", price: 580, available: true },
    ],
  },
];
