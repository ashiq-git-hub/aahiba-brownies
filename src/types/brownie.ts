export type ToppingCategory = "nuts" | "chocolate" | "drizzle" | "crunch";

export type BrownieBaseSizeId = "1_pcs" | "half_kg";

export type BrownieVarietyId =
  | "plain"
  | "nuts"
  | "ragi"
  | "double-chocolate"
  | "triple-chocolate"
  | "oreo-kitkat";

export type BrownieFinishId = "classic_crinkle" | "extra_fudgy" | "double_ganache";

export interface BrownieBaseSize {
  id: BrownieBaseSizeId;
  name: string;
  subtitle: string;
  weightOrCount: string;
  price: number;
  promoLabel?: string;
  isPlaceholderPrice?: boolean;
  image: string;
}

export interface BrownieVarietyPreset {
  id: BrownieVarietyId;
  name: string;
  shortName: string;
  description: string;
  defaultToppings: string[];
  baseTintHex: string;
  crustTintHex: string;
  isRagi?: boolean;
}

export interface BrownieFinishOption {
  id: BrownieFinishId;
  name: string;
  description: string;
  priceDelta: number;
  roughnessScale: number;
  glossBoost: number;
  crustDarkness: number;
  crumbDensity: number;
}

export interface IngredientConfig {
  id: string;
  name: string;
  description: string;
  category: ToppingCategory;
  pricePerPiece: number;
  priceHalfKg: number;
  isPlaceholderPrice: boolean;
  available: boolean;
  displayOrder: number;
  image: string;
  assetRef: string;
  swatchHex: string;
  secondaryHex?: string;
  materialEffect?: {
    glossDelta?: number;
    roughnessDelta?: number;
    darknessDelta?: number;
    crumbBoost?: number;
  };
}

export interface MenuProduct {
  id: string;
  varietyId: BrownieVarietyId;
  name: string;
  tagline: string;
  description: string;
  image: string;
  badge?: string;
  presetToppings: string[];
  isPlaceholderPrice?: boolean;
  variants: {
    id: string;
    label: string;
    weightOrCount: string;
    price: number;
    promoLabel?: string;
    available: boolean;
  }[];
}

export interface CartItem {
  cartItemId: string;
  type: "custom" | "menu";
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  image: string;
  varietyId?: BrownieVarietyId;
  selectedToppingIds: string[];
  finishId?: BrownieFinishId;
  customNotes?: string;
}

export type FulfillmentType = "pickup" | "delivery";

export interface CheckoutFormState {
  customerName: string;
  customerPhone: string;
  fulfillment: FulfillmentType;
  deliveryAddress: string;
  specialInstructions: string;
}
