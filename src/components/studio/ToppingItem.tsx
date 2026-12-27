"use client";

import React from "react";
import { Check, Plus } from "lucide-react";
import { formatINR, getToppingPriceForSize } from "@/lib/pricing";
import { BrownieBaseSizeId, IngredientConfig } from "@/types/brownie";

interface ToppingItemProps {
  ingredient: IngredientConfig;
  baseSizeId: BrownieBaseSizeId;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function ToppingItem({
  ingredient,
  baseSizeId,
  selected,
  onToggle,
}: ToppingItemProps) {
  const price = getToppingPriceForSize(ingredient, baseSizeId);

  return (
    <button
      type="button"
      onClick={() => onToggle(ingredient.id)}
      disabled={!ingredient.available}
      aria-pressed={selected}
      className={`group flex min-h-[60px] w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200 ${
        selected
          ? "border-[#24150f] bg-[#f7f3ec] shadow-[0_0_0_1px_#24150f]"
          : "border-[#24150f]/10 bg-white/80 hover:border-[#24150f]/25 hover:bg-white"
      } ${!ingredient.available ? "cursor-not-allowed opacity-50" : "cursor-pointer active:scale-[0.99]"}`}
    >
      <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#24150f]/10 bg-[#efe7dc]">
        <img
          src={ingredient.image}
          alt={ingredient.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span
          aria-hidden="true"
          className="absolute right-1 bottom-1 h-3 w-3 rounded-full border border-white shadow-2xs"
          style={{
            background: ingredient.secondaryHex
              ? `linear-gradient(135deg, ${ingredient.swatchHex} 45%, ${ingredient.secondaryHex} 100%)`
              : ingredient.swatchHex,
          }}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-medium text-[#24150f]">{ingredient.name}</p>
          <span className="shrink-0 text-xs font-semibold text-[#68432f] tabular-nums">
            +{formatINR(price)}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-1 text-xs text-[#a69b90]">{ingredient.description}</p>
      </div>

      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-200 sm:h-7 sm:w-7 ${
          selected
            ? "bg-[#24150f] text-[#f7f3ec]"
            : "bg-[#efe7dc] text-[#382016] group-hover:bg-[#d9c19b]/60"
        }`}
      >
        {selected ? <Check className="h-3.5 w-3.5 stroke-[2.5]" /> : <Plus className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
