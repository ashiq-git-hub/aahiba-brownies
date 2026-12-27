"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Minus, Plus, ShoppingBag } from "lucide-react";
import {
  calculateCustomBrownieUnitPrice,
  formatINR,
  getBaseSizeById,
  getIngredientById,
  getVarietyById,
} from "@/lib/pricing";
import {
  BrownieBaseSizeId,
  BrownieFinishId,
  BrownieVarietyId,
} from "@/types/brownie";

interface PriceSummaryProps {
  varietyId: BrownieVarietyId;
  baseSizeId: BrownieBaseSizeId;
  finishId: BrownieFinishId;
  selectedToppingIds: string[];
  quantity: number;
  customNotes: string;
  cartItemCount: number;
  onQuantityChange: (qty: number) => void;
  onNotesChange: (notes: string) => void;
  onAddToOrder: () => void;
}

export function PriceSummary({
  varietyId,
  baseSizeId,
  finishId,
  selectedToppingIds,
  quantity,
  customNotes,
  cartItemCount,
  onQuantityChange,
  onNotesChange,
  onAddToOrder,
}: PriceSummaryProps) {
  const [justAdded, setJustAdded] = useState(false);

  const base = getBaseSizeById(baseSizeId);
  const variety = getVarietyById(varietyId);
  const pricing = calculateCustomBrownieUnitPrice(baseSizeId, finishId, selectedToppingIds);
  const totalForLine = pricing.unitPrice * quantity;

  const handleAdd = () => {
    onAddToOrder();
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 2200);
  };

  return (
    <div className="glass-light rounded-2xl p-3.5 sm:p-5">
      <div className="mb-2.5 hidden flex-wrap items-center gap-1.5 sm:flex">
        <span className="rounded-full bg-[#efe7dc] px-2.5 py-1 text-[11px] font-medium text-[#24150f]">
          {variety.name} • {base.weightOrCount} ({formatINR(pricing.basePrice)})
        </span>
        {selectedToppingIds.length === 0 ? (
          <span className="text-xs text-[#68432f]">Plain classic brownie — pick toppings on the right</span>
        ) : (
          selectedToppingIds.map((id) => {
            const ing = getIngredientById(id);
            if (!ing) return null;
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#24150f]/10 bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-[#382016]"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: ing.swatchHex }}
                />
                {ing.name}
              </span>
            );
          })
        )}
      </div>

      <div className="mb-3">
        <input
          type="text"
          value={customNotes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Optional note (e.g., extra crisp, birthday message)..."
          maxLength={120}
          className="w-full rounded-xl border border-[#24150f]/10 bg-white/80 px-3.5 py-2.5 text-base text-[#24150f] placeholder-[#a69b90] transition-colors focus:border-[#24150f] focus:bg-white focus:outline-none sm:py-2 sm:text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="inline-flex items-center rounded-full border border-[#24150f]/12 bg-white/85 p-0.5">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-[#efe7dc] lg:h-8 lg:w-8"
            >
              <Minus className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
            </button>
            <span className="min-w-7 text-center text-sm font-semibold text-[#24150f] tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => onQuantityChange(quantity + 1)}
              className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-[#efe7dc] lg:h-8 lg:w-8"
            >
              <Plus className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
            </button>
          </div>

          <div>
            <p className="text-[11px] text-[#68432f]">
              {quantity} × {formatINR(pricing.unitPrice)}
            </p>
            <p className="font-serif text-2xl text-[#24150f] tabular-nums sm:text-3xl">
              {formatINR(totalForLine)}
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#24150f] px-5 py-3 text-sm font-medium text-[#f7f3ec] shadow-xs transition-all duration-200 hover:bg-[#382016] active:scale-[0.98] sm:flex-none"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                Added to Bag
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                Add to Order
              </>
            )}
          </button>

          {cartItemCount > 0 && (
            <Link
              href="/checkout"
              className="inline-flex min-h-[46px] items-center gap-1.5 rounded-full border border-[#24150f]/15 bg-white/85 px-4 py-3 text-xs font-medium text-[#24150f] transition-colors hover:bg-white"
            >
              Checkout ({cartItemCount})
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
