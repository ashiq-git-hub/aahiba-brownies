"use client";

import React, { useMemo, useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";
import { INGREDIENTS_CATALOGUE, TOPPING_CATEGORIES } from "@/config/ingredients";
import {
  BROWNIE_BASE_SIZES,
  BROWNIE_FINISH_OPTIONS,
  BROWNIE_VARIETY_PRESETS,
} from "@/config/products";
import { formatINR } from "@/lib/pricing";
import {
  BrownieBaseSizeId,
  BrownieFinishId,
  BrownieVarietyId,
} from "@/types/brownie";
import { ToppingItem } from "@/components/studio/ToppingItem";

interface ToppingPanelProps {
  varietyId: BrownieVarietyId;
  baseSizeId: BrownieBaseSizeId;
  finishId: BrownieFinishId;
  selectedToppingIds: string[];
  onSelectVariety: (id: BrownieVarietyId) => void;
  onSelectSize: (id: BrownieBaseSizeId) => void;
  onSelectFinish: (id: BrownieFinishId) => void;
  onToggleTopping: (id: string) => void;
  onClearToppings: () => void;
  onResetStudio: () => void;
}

export function ToppingPanel({
  varietyId,
  baseSizeId,
  finishId,
  selectedToppingIds,
  onSelectVariety,
  onSelectSize,
  onSelectFinish,
  onToggleTopping,
  onClearToppings,
  onResetStudio,
}: ToppingPanelProps) {
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const filteredIngredients = useMemo(() => {
    return [...INGREDIENTS_CATALOGUE]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .filter((item) => activeCategory === "all" || item.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="flex h-full flex-col gap-4">
      {/* 1. Brownie Variety (2 cols on <=374px small phones, 3 cols above) */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#24150f]">1. Brownie Variety</span>
          <span className="text-[11px] text-[#a69b90]">Tap to load</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 min-[380px]:grid-cols-3">
          {BROWNIE_VARIETY_PRESETS.map((preset) => {
            const active = varietyId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSelectVariety(preset.id)}
                title={preset.description}
                className={`min-h-[44px] rounded-xl border px-2 py-2 text-center text-xs font-medium transition-all duration-200 sm:min-h-[38px] sm:text-[11px] ${
                  active
                    ? "border-[#24150f] bg-[#24150f] text-[#f7f3ec] shadow-xs"
                    : "border-[#24150f]/10 bg-[#f7f3ec] text-[#68432f] hover:border-[#24150f]/25 hover:text-[#24150f]"
                }`}
              >
                {preset.shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Size */}
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-[#24150f]">2. Choose Size</span>
          <span className="text-[11px] text-[#a69b90]">Official base pricing</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {BROWNIE_BASE_SIZES.map((size) => {
            const active = baseSizeId === size.id;
            return (
              <button
                key={size.id}
                type="button"
                onClick={() => onSelectSize(size.id)}
                className={`min-h-[54px] rounded-xl border p-2.5 text-left transition-all duration-200 ${
                  active
                    ? "border-[#24150f] bg-[#f7f3ec] shadow-[0_0_0_1px_#24150f]"
                    : "border-[#24150f]/10 bg-white/75 hover:border-[#24150f]/25"
                }`}
              >
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-xs font-semibold text-[#24150f]">
                    {size.weightOrCount}
                  </span>
                  <span className="text-xs font-semibold text-[#68432f] tabular-nums">
                    {formatINR(size.price)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-[#a69b90]">
                  {size.promoLabel ? `${size.name} • ${size.promoLabel}` : size.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Bake Style */}
      <div>
        <span className="mb-1.5 block text-xs font-semibold text-[#24150f]">
          3. Bake Style
        </span>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#efe7dc] p-1">
          {BROWNIE_FINISH_OPTIONS.map((fin) => {
            const active = finishId === fin.id;
            return (
              <button
                key={fin.id}
                type="button"
                onClick={() => onSelectFinish(fin.id)}
                title={fin.description}
                className={`min-h-[40px] rounded-lg px-1.5 py-1.5 text-center text-[11px] font-medium transition-all duration-200 sm:min-h-[34px] ${
                  active
                    ? "bg-white text-[#24150f] shadow-2xs"
                    : "text-[#68432f] hover:text-[#24150f]"
                }`}
              >
                {fin.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Toppings */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#24150f]">
            4. Toppings ({selectedToppingIds.length})
          </span>
          <div className="flex items-center gap-1">
            {selectedToppingIds.length > 0 && (
              <button
                type="button"
                onClick={onClearToppings}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#68432f] transition-colors hover:bg-[#efe7dc] hover:text-[#24150f]"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onResetStudio}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#68432f] transition-colors hover:bg-[#efe7dc] hover:text-[#24150f]"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        {/* Horizontal scrollable filter pills (deliberate & compact) */}
        <div className="mb-2.5 flex gap-1.5 overflow-x-auto pb-1">
          {TOPPING_CATEGORIES.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`min-h-[40px] shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 sm:min-h-[32px] sm:px-3 sm:py-1 sm:text-[11px] ${
                  active
                    ? "bg-[#24150f] text-[#f7f3ec]"
                    : "bg-[#efe7dc] text-[#68432f] hover:bg-[#d9c19b]/50"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-2 lg:overflow-y-auto lg:pr-1">
          {filteredIngredients.map((ing) => (
            <ToppingItem
              key={ing.id}
              ingredient={ing}
              baseSizeId={baseSizeId}
              selected={selectedToppingIds.includes(ing.id)}
              onToggle={onToggleTopping}
            />
          ))}
        </div>

        <p className="mt-2.5 text-[11px] leading-relaxed text-[#a69b90]">
          Plain Brownie uses official stall pricing (1 PCS ₹40 / 1/2 KG ₹450). Topping add-on
          rates are editable placeholders confirmed on WhatsApp.
        </p>
      </div>
    </div>
  );
}
