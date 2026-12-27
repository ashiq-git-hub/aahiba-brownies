"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { BrownieCanvas, CameraPreset } from "@/components/studio/BrownieCanvas";
import { PriceSummary } from "@/components/studio/PriceSummary";
import { ToppingPanel } from "@/components/studio/ToppingPanel";
import { BUSINESS_CONFIG } from "@/config/business";
import { BROWNIE_VARIETY_PRESETS } from "@/config/products";
import { calculateCartTotals, getBaseSizeById, getVarietyById } from "@/lib/pricing";
import { useBrownieStore } from "@/store/brownieStore";
import { BrownieVarietyId } from "@/types/brownie";

function StudioContent() {
  const searchParams = useSearchParams();
  const {
    varietyId,
    baseSizeId,
    finishId,
    selectedToppingIds,
    studioQuantity,
    customNotes,
    cart,
    applyVarietyPreset,
    setBaseSizeId,
    setFinishId,
    toggleTopping,
    clearToppings,
    resetStudio,
    setStudioQuantity,
    setCustomNotes,
    addCustomToCart,
  } = useBrownieStore();

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>("hero");
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [mobilePanelExpanded, setMobilePanelExpanded] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const param = searchParams.get("variety");
    if (!param) return;
    const match = BROWNIE_VARIETY_PRESETS.find((v) => v.id === param);
    if (match) {
      applyVarietyPreset(match.id as BrownieVarietyId);
    }
  }, [searchParams, applyVarietyPreset]);

  const handleSelectPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setPresetTrigger((n) => n + 1);
  };

  const baseSize = getBaseSizeById(baseSizeId);
  const activeVariety = getVarietyById(varietyId);
  const { totalItems } = hydrated ? calculateCartTotals(cart) : { totalItems: 0 };

  return (
    <div className="min-h-[calc(100dvh-4.5rem)] bg-[#f7f3ec] text-[#24150f]">
      <div className="mx-auto max-w-6xl px-3 py-3 sm:px-6 sm:py-5 lg:px-8">
        {/* Compact Header */}
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2 sm:mb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#68432f] uppercase">
              {BUSINESS_CONFIG.brandName} • Customizer
            </p>
            <h1 className="mt-0.5 font-serif text-[clamp(1.65rem,4.2vw,2.35rem)] leading-tight tracking-tight text-[#24150f]">
              Build Your Own Brownie
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#68432f]">
            <span className="glass-light rounded-full px-3 py-1.5">
              {activeVariety.shortName} •{" "}
              <strong className="text-[#24150f]">{baseSize.weightOrCount}</strong>
            </span>
            <span className="glass-light hidden rounded-full px-3 py-1.5 sm:inline-block">
              Toppings: <strong className="text-[#24150f]">{selectedToppingIds.length}</strong>
            </span>
          </div>
        </div>

        {/* Responsive Layout:
            - Mobile Portrait (< lg): 3D Preview -> Live Price Bar -> Controls (zero overlap!)
            - Mobile Landscape (max-h <= 520px & min-w >= 520px): 2-col side-by-side (3D left, scrollable controls+price right)
            - Laptop / Desktop (lg+): 12-col side-by-side fitting cleanly above 768px laptop fold */}
        <div className="grid grid-cols-1 gap-4 [@media(max-height:520px)_and_(min-width:520px)]:grid-cols-12 lg:grid-cols-12 lg:gap-6">
          {/* 3D Preview + Desktop/Portrait Summary */}
          <div className="flex flex-col gap-3 [@media(max-height:520px)_and_(min-width:520px)]:col-span-6 lg:col-span-7">
            <div className="relative h-[265px] w-full overflow-hidden rounded-2xl border border-[#24150f]/8 bg-[#efe7dc] shadow-[0_18px_46px_-14px_rgba(36,21,15,0.12)] min-[375px]:h-[320px] sm:h-[380px] [@media(max-height:520px)_and_(min-width:520px)]:h-[calc(100dvh-7.5rem)] [@media(max-height:520px)_and_(min-width:520px)]:min-h-[220px] lg:h-[clamp(340px,calc(100dvh-18.5rem),470px)]">
              <div className="glass-light pointer-events-none absolute top-3 left-3 z-10 rounded-full px-3 py-1 text-[11px] font-medium text-[#24150f]">
                {activeVariety.name}
              </div>

              <BrownieCanvas
                varietyId={varietyId}
                finishId={finishId}
                selectedToppingIds={selectedToppingIds}
                cameraPreset={cameraPreset}
                presetTrigger={presetTrigger}
                onSelectPreset={handleSelectPreset}
              />
            </div>

            {/* Summary in natural flow for Mobile Portrait & Laptop/Desktop (hidden only in compact Landscape where it sits inside the scrollable right column) */}
            <div className="[@media(max-height:520px)_and_(min-width:520px)]:hidden">
              <PriceSummary
                varietyId={varietyId}
                baseSizeId={baseSizeId}
                finishId={finishId}
                selectedToppingIds={selectedToppingIds}
                quantity={studioQuantity}
                customNotes={customNotes}
                cartItemCount={totalItems}
                onQuantityChange={setStudioQuantity}
                onNotesChange={setCustomNotes}
                onAddToOrder={addCustomToCart}
              />
            </div>
          </div>

          {/* Right: Customization Controls */}
          <aside className="[@media(max-height:520px)_and_(min-width:520px)]:col-span-6 lg:col-span-5">
            <div className="glass-light flex flex-col overflow-hidden rounded-2xl [@media(max-height:520px)_and_(min-width:520px)]:max-h-[calc(100dvh-7.5rem)] [@media(max-height:520px)_and_(min-width:520px)]:overflow-y-auto lg:h-[clamp(510px,calc(100dvh-9.5rem),670px)]">
              <button
                type="button"
                onClick={() => setMobilePanelExpanded((v) => !v)}
                className="flex min-h-[48px] items-center justify-between border-b border-[#24150f]/8 bg-white/55 px-4 py-3 text-left [@media(max-height:520px)_and_(min-width:520px)]:hidden lg:hidden"
              >
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#24150f]">
                  <SlidersHorizontal className="h-4 w-4 text-[#68432f]" />
                  Variety, Size &amp; Toppings ({selectedToppingIds.length})
                </span>
                {mobilePanelExpanded ? (
                  <ChevronUp className="h-4 w-4 text-[#68432f]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#68432f]" />
                )}
              </button>

              <div
                className={`p-3.5 sm:p-5 ${
                  mobilePanelExpanded ? "block" : "hidden [@media(max-height:520px)_and_(min-width:520px)]:block lg:block"
                } flex-1 lg:overflow-hidden`}
              >
                <ToppingPanel
                  varietyId={varietyId}
                  baseSizeId={baseSizeId}
                  finishId={finishId}
                  selectedToppingIds={selectedToppingIds}
                  onSelectVariety={applyVarietyPreset}
                  onSelectSize={setBaseSizeId}
                  onSelectFinish={setFinishId}
                  onToggleTopping={toggleTopping}
                  onClearToppings={clearToppings}
                  onResetStudio={resetStudio}
                />
              </div>

              {/* In compact Landscape mode only, include PriceSummary inside the scrollable right column */}
              <div className="hidden border-t border-[#24150f]/8 p-3 [@media(max-height:520px)_and_(min-width:520px)]:block">
                <PriceSummary
                  varietyId={varietyId}
                  baseSizeId={baseSizeId}
                  finishId={finishId}
                  selectedToppingIds={selectedToppingIds}
                  quantity={studioQuantity}
                  customNotes={customNotes}
                  cartItemCount={totalItems}
                  onQuantityChange={setStudioQuantity}
                  onNotesChange={setCustomNotes}
                  onAddToOrder={addCustomToCart}
                />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function BrownieStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#68432f]">
          Loading 3D Brownie Customizer...
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
