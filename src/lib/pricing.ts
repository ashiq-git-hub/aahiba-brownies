import { BUSINESS_CONFIG } from "@/config/business";
import { INGREDIENTS_CATALOGUE } from "@/config/ingredients";
import {
  BROWNIE_BASE_SIZES,
  BROWNIE_FINISH_OPTIONS,
  BROWNIE_VARIETY_PRESETS,
} from "@/config/products";
import {
  BrownieBaseSize,
  BrownieBaseSizeId,
  BrownieFinishId,
  BrownieVarietyId,
  CartItem,
  IngredientConfig,
} from "@/types/brownie";

export function formatINR(amount: number): string {
  return `${BUSINESS_CONFIG.currency.symbol}${amount.toLocaleString("en-IN")}`;
}

export function getBaseSizeById(id: BrownieBaseSizeId): BrownieBaseSize {
  return BROWNIE_BASE_SIZES.find((s) => s.id === id) ?? BROWNIE_BASE_SIZES[0];
}

export function getVarietyById(id: BrownieVarietyId) {
  return BROWNIE_VARIETY_PRESETS.find((v) => v.id === id) ?? BROWNIE_VARIETY_PRESETS[0];
}

export function getFinishById(id: BrownieFinishId) {
  return BROWNIE_FINISH_OPTIONS.find((f) => f.id === id) ?? BROWNIE_FINISH_OPTIONS[0];
}

export function getIngredientById(id: string): IngredientConfig | undefined {
  return INGREDIENTS_CATALOGUE.find((item) => item.id === id);
}

export function getToppingPriceForSize(
  ingredient: IngredientConfig,
  baseSizeId: BrownieBaseSizeId
): number {
  return baseSizeId === "half_kg" ? ingredient.priceHalfKg : ingredient.pricePerPiece;
}

export function calculateCustomBrownieUnitPrice(
  baseSizeId: BrownieBaseSizeId,
  finishId: BrownieFinishId,
  selectedToppingIds: string[]
): {
  basePrice: number;
  finishDelta: number;
  toppingsTotal: number;
  unitPrice: number;
  hasPlaceholderToppings: boolean;
} {
  const base = getBaseSizeById(baseSizeId);
  const finish = getFinishById(finishId);

  let toppingsTotal = 0;
  let hasPlaceholderToppings = false;

  const uniqueIds = Array.from(new Set(selectedToppingIds));
  for (const id of uniqueIds) {
    const ing = getIngredientById(id);
    if (ing && ing.available) {
      toppingsTotal += getToppingPriceForSize(ing, baseSizeId);
      if (ing.isPlaceholderPrice) hasPlaceholderToppings = true;
    }
  }

  return {
    basePrice: base.price,
    finishDelta: finish.priceDelta,
    toppingsTotal,
    unitPrice: base.price + finish.priceDelta + toppingsTotal,
    hasPlaceholderToppings,
  };
}

export function calculateCartTotals(items: CartItem[]): {
  totalItems: number;
  subtotal: number;
} {
  let totalItems = 0;
  let subtotal = 0;

  for (const item of items) {
    const qty = Math.max(1, item.quantity);
    totalItems += qty;
    subtotal += item.unitPrice * qty;
  }

  return { totalItems, subtotal };
}
