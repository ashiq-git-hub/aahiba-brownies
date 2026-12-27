import { create } from "zustand";
import { persist } from "zustand/middleware";
import { INGREDIENTS_CATALOGUE } from "@/config/ingredients";
import {
  BROWNIE_BASE_SIZES,
  BROWNIE_FINISH_OPTIONS,
  BROWNIE_VARIETY_PRESETS,
  MENU_PRODUCTS,
} from "@/config/products";
import { sanitizeOrderText } from "@/lib/order";
import {
  calculateCustomBrownieUnitPrice,
  getBaseSizeById,
  getVarietyById,
} from "@/lib/pricing";
import {
  BrownieBaseSizeId,
  BrownieFinishId,
  BrownieVarietyId,
  CartItem,
  MenuProduct,
} from "@/types/brownie";

interface BrownieStoreState {
  varietyId: BrownieVarietyId;
  baseSizeId: BrownieBaseSizeId;
  finishId: BrownieFinishId;
  selectedToppingIds: string[];
  studioQuantity: number;
  customNotes: string;

  cart: CartItem[];
  lastAddedAt: number | null;
  isCartOpen: boolean;

  setCartOpen: (open: boolean) => void;
  applyVarietyPreset: (id: BrownieVarietyId) => void;
  setBaseSizeId: (id: BrownieBaseSizeId) => void;
  setFinishId: (id: BrownieFinishId) => void;
  toggleTopping: (id: string) => void;
  clearToppings: () => void;
  resetStudio: () => void;
  setStudioQuantity: (qty: number) => void;
  setCustomNotes: (notes: string) => void;

  addCustomToCart: () => CartItem;
  addMenuToCart: (
    product: MenuProduct,
    variantId: string,
    quantity: number
  ) => CartItem | null;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
}

const DEFAULT_STUDIO = {
  varietyId: "plain" as BrownieVarietyId,
  baseSizeId: "1_pcs" as BrownieBaseSizeId,
  finishId: "classic_crinkle" as BrownieFinishId,
  selectedToppingIds: [] as string[],
  studioQuantity: 1,
  customNotes: "",
};

function makeCartSignature(
  type: "custom" | "menu",
  key: string,
  finishId: string | undefined,
  toppings: string[],
  notes: string
): string {
  const sorted = [...toppings].sort().join(",");
  return `${type}::${key}::${finishId ?? ""}::${sorted}::${notes.trim()}`;
}

export const useBrownieStore = create<BrownieStoreState>()(
  persist(
    (set, get) => ({
      ...DEFAULT_STUDIO,
      cart: [],
      lastAddedAt: null,
      isCartOpen: false,

      setCartOpen: (isCartOpen) => set({ isCartOpen }),

      applyVarietyPreset: (varietyId) => {
        const preset = getVarietyById(varietyId);
        set({
          varietyId,
          selectedToppingIds: [...preset.defaultToppings],
        });
      },

      setBaseSizeId: (baseSizeId) => set({ baseSizeId }),
      setFinishId: (finishId) => set({ finishId }),

      toggleTopping: (id) =>
        set((state) => {
          const exists = state.selectedToppingIds.includes(id);
          return {
            selectedToppingIds: exists
              ? state.selectedToppingIds.filter((t) => t !== id)
              : [...state.selectedToppingIds, id],
          };
        }),

      clearToppings: () => set({ selectedToppingIds: [] }),

      resetStudio: () => set({ ...DEFAULT_STUDIO }),

      setStudioQuantity: (qty) =>
        set({ studioQuantity: Math.min(50, Math.max(1, Math.floor(qty) || 1)) }),

      setCustomNotes: (customNotes) => set({ customNotes }),

      addCustomToCart: () => {
        const {
          varietyId,
          baseSizeId,
          finishId,
          selectedToppingIds,
          studioQuantity,
          customNotes,
          cart,
        } = get();
        const base = getBaseSizeById(baseSizeId);
        const variety = getVarietyById(varietyId);
        const { unitPrice } = calculateCustomBrownieUnitPrice(
          baseSizeId,
          finishId,
          selectedToppingIds
        );

        const signature = makeCartSignature(
          "custom",
          `${varietyId}_${baseSizeId}`,
          finishId,
          selectedToppingIds,
          customNotes
        );

        const existingIndex = cart.findIndex((item) => item.cartItemId === signature);
        let targetItem: CartItem;

        if (existingIndex >= 0) {
          const nextCart = [...cart];
          targetItem = {
            ...nextCart[existingIndex],
            quantity: nextCart[existingIndex].quantity + studioQuantity,
            unitPrice,
          };
          nextCart[existingIndex] = targetItem;
          set({ cart: nextCart, lastAddedAt: Date.now() });
        } else {
          targetItem = {
            cartItemId: signature,
            type: "custom",
            name:
              selectedToppingIds.length === 0
                ? variety.name
                : `Custom ${variety.name}`,
            variantLabel: base.weightOrCount,
            unitPrice,
            quantity: studioQuantity,
            image: base.image,
            varietyId,
            selectedToppingIds: [...selectedToppingIds],
            finishId,
            customNotes: customNotes.trim() || undefined,
          };
          set({ cart: [...cart, targetItem], lastAddedAt: Date.now() });
        }

        return targetItem;
      },

      addMenuToCart: (product, variantId, quantity) => {
        const variant = product.variants.find((v) => v.id === variantId);
        if (!variant || !variant.available) return null;

        const safeQty = Math.min(50, Math.max(1, Math.floor(quantity) || 1));
        const signature = makeCartSignature(
          "menu",
          `${product.id}_${variant.id}`,
          undefined,
          product.presetToppings,
          ""
        );
        const { cart } = get();
        const existingIndex = cart.findIndex((item) => item.cartItemId === signature);
        let targetItem: CartItem;

        if (existingIndex >= 0) {
          const nextCart = [...cart];
          targetItem = {
            ...nextCart[existingIndex],
            quantity: nextCart[existingIndex].quantity + safeQty,
            unitPrice: variant.price,
          };
          nextCart[existingIndex] = targetItem;
          set({ cart: nextCart, lastAddedAt: Date.now() });
        } else {
          targetItem = {
            cartItemId: signature,
            type: "menu",
            name: product.name,
            variantLabel: variant.weightOrCount,
            unitPrice: variant.price,
            quantity: safeQty,
            image: product.image,
            varietyId: product.varietyId,
            selectedToppingIds: [...product.presetToppings],
          };
          set({ cart: [...cart, targetItem], lastAddedAt: Date.now() });
        }

        return targetItem;
      },

      updateCartQuantity: (cartItemId, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return { cart: state.cart.filter((i) => i.cartItemId !== cartItemId) };
          }
          return {
            cart: state.cart.map((item) =>
              item.cartItemId === cartItemId
                ? { ...item, quantity: Math.min(50, Math.floor(quantity)) }
                : item
            ),
          };
        }),

      removeCartItem: (cartItemId) =>
        set((state) => ({
          cart: state.cart.filter((item) => item.cartItemId !== cartItemId),
        })),

      clearCart: () => set({ cart: [] }),
    }),
    {
      name: "aahiba-brownies-store-v2",
      partialize: (state) => ({
        varietyId: state.varietyId,
        baseSizeId: state.baseSizeId,
        finishId: state.finishId,
        selectedToppingIds: state.selectedToppingIds,
        studioQuantity: state.studioQuantity,
        customNotes: state.customNotes,
        cart: state.cart,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;

        // Validate persisted selections & recompute authoritative catalog prices
        // so tampered localStorage values cannot inject negative or altered prices.
        const validToppings = new Set(INGREDIENTS_CATALOGUE.map((i) => i.id));
        const validVarieties = new Set(BROWNIE_VARIETY_PRESETS.map((v) => v.id));
        const validSizes = new Set(BROWNIE_BASE_SIZES.map((s) => s.id));
        const validFinishes = new Set(BROWNIE_FINISH_OPTIONS.map((f) => f.id));

        if (!validVarieties.has(state.varietyId)) state.varietyId = "plain";
        if (!validSizes.has(state.baseSizeId)) state.baseSizeId = "1_pcs";
        if (!validFinishes.has(state.finishId)) state.finishId = "classic_crinkle";
        state.selectedToppingIds = (state.selectedToppingIds || []).filter((id) =>
          validToppings.has(id)
        );
        state.studioQuantity = Math.min(
          50,
          Math.max(1, Math.floor(Number(state.studioQuantity) || 1))
        );
        state.customNotes = sanitizeOrderText(state.customNotes || "", false).slice(0, 120);

        if (Array.isArray(state.cart)) {
          state.cart = state.cart
            .filter((item) => item && typeof item.cartItemId === "string")
            .map((item) => {
              const safeQty = Math.min(
                50,
                Math.max(1, Math.floor(Number(item.quantity) || 1))
              );
              const safeToppings = (item.selectedToppingIds || []).filter((id) =>
                validToppings.has(id)
              );

              if (item.type === "custom") {
                const sizeMatch = BROWNIE_BASE_SIZES.find(
                  (s) => s.weightOrCount === item.variantLabel
                );
                const sizeId = sizeMatch?.id ?? "1_pcs";
                const finId = validFinishes.has(item.finishId as BrownieFinishId)
                  ? (item.finishId as BrownieFinishId)
                  : "classic_crinkle";
                const { unitPrice } = calculateCustomBrownieUnitPrice(
                  sizeId,
                  finId,
                  safeToppings
                );
                return {
                  ...item,
                  quantity: safeQty,
                  unitPrice,
                  selectedToppingIds: safeToppings,
                  customNotes: item.customNotes
                    ? sanitizeOrderText(item.customNotes, false).slice(0, 120)
                    : undefined,
                };
              }

              // Menu item: match against authoritative MENU_PRODUCTS variant price
              const menuProd = MENU_PRODUCTS.find(
                (p) => p.name === item.name || p.varietyId === item.varietyId
              );
              const menuVariant = menuProd?.variants.find(
                (v) => v.weightOrCount === item.variantLabel
              );
              return {
                ...item,
                quantity: safeQty,
                unitPrice: menuVariant ? menuVariant.price : Math.max(0, Number(item.unitPrice) || 0),
                selectedToppingIds: menuProd ? [...menuProd.presetToppings] : safeToppings,
              };
            });
        } else {
          state.cart = [];
        }
      },
    }
  )
);
