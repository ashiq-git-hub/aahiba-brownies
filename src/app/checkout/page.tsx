"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  buildWhatsAppOrderUrl,
  formatWhatsAppOrderMessage,
  generateOrderReference,
  validateCheckoutOrder,
} from "@/lib/order";
import {
  calculateCartTotals,
  formatINR,
  getFinishById,
  getIngredientById,
} from "@/lib/pricing";
import { useBrownieStore } from "@/store/brownieStore";
import { CheckoutFormState } from "@/types/brownie";

export default function CheckoutPage() {
  const { cart, updateCartQuantity, removeCartItem, clearCart } = useBrownieStore();

  const [hydrated, setHydrated] = useState(false);
  const [orderId, setOrderId] = useState<string>("");
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [form, setForm] = useState<CheckoutFormState>({
    customerName: "",
    customerPhone: "",
    fulfillment: "pickup",
    deliveryAddress: "",
    specialInstructions: "",
  });

  useEffect(() => {
    setHydrated(true);
    setOrderId(generateOrderReference());
  }, []);

  const items = hydrated ? cart : [];
  const { totalItems, subtotal } = calculateCartTotals(items);

  const validation = useMemo(() => validateCheckoutOrder(form, items), [form, items]);

  const previewMessage = useMemo(() => {
    if (!orderId || items.length === 0) return "";
    return formatWhatsAppOrderMessage({
      orderId,
      items,
      totalAmount: subtotal,
      form: {
        ...form,
        customerName: form.customerName.trim() || "Customer",
      },
    });
  }, [orderId, items, subtotal, form]);

  const handleOrderNow = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    if (!validation.valid) {
      return;
    }

    const message = formatWhatsAppOrderMessage({
      orderId,
      items,
      totalAmount: subtotal,
      form,
    });
    const url = buildWhatsAppOrderUrl(message);
    window.open(url, "_blank", "noopener,noreferrer");
    setWhatsappOpened(true);
  };

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#68432f]">
        Loading your order bag...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#24150f]/10 pb-6">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#68432f] uppercase">
            {BUSINESS_CONFIG.brandName} • Order Review
          </p>
          <h1 className="mt-1 font-serif text-[clamp(2rem,4.5vw,2.75rem)] tracking-tight text-[#24150f]">
            Your Brownie Bag
          </h1>
        </div>

        <div className="glass-light inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-[#68432f]">
          <span>Order Ref:</span>
          <strong className="font-mono tracking-wider text-[#24150f]">{orderId}</strong>
          <button
            type="button"
            title="Generate new order reference"
            onClick={() => {
              setOrderId(generateOrderReference());
              setWhatsappOpened(false);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#68432f] hover:bg-white/60 hover:text-[#24150f]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#24150f]/8 bg-white/80 p-8 text-center shadow-xs sm:p-10">
          <ShoppingBag className="mx-auto h-9 w-9 text-[#68432f]" />
          <h2 className="mt-4 font-serif text-3xl text-[#24150f]">Your bag is empty</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#68432f]">
            Pick up freshly baked brownies from our menu or customize one with your favorite
            toppings in 3D.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/menu"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#24150f] px-6 py-3 text-sm font-medium text-[#f7f3ec] hover:bg-[#382016]"
            >
              Browse Menu
            </Link>
            <Link
              href="/studio"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#24150f]/15 bg-[#f7f3ec] px-6 py-3 text-sm font-medium text-[#24150f] hover:bg-[#efe7dc]"
            >
              <Sparkles className="h-4 w-4 text-[#b98b59]" />
              Customize Your Own Brownie
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-2xl border border-[#24150f]/8 bg-white/85 p-4 shadow-xs sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#24150f]">
                  Selected Items ({totalItems})
                </h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="min-h-[36px] px-2 text-xs font-medium text-[#68432f] underline-offset-2 hover:text-[#24150f] hover:underline"
                >
                  Clear Bag
                </button>
              </div>

              <div className="divide-y divide-[#24150f]/8">
                {items.map((item) => {
                  const finish = item.finishId ? getFinishById(item.finishId) : null;
                  return (
                    <div key={item.cartItemId} className="flex gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-18 w-18 shrink-0 rounded-xl border border-[#24150f]/8 object-cover sm:h-20 sm:w-20"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-serif text-lg leading-tight text-[#24150f] sm:text-xl">
                              {item.name}
                            </h3>
                            <p className="text-xs font-medium text-[#68432f]">
                              {item.variantLabel}
                              {finish ? ` • ${finish.name}` : ""}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={`Remove ${item.name}`}
                            onClick={() => removeCartItem(item.cartItemId)}
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#a69b90] hover:bg-[#efe7dc] hover:text-[#24150f] sm:h-9 sm:w-9"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {item.selectedToppingIds.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.selectedToppingIds.map((id) => {
                              const ing = getIngredientById(id);
                              return (
                                <span
                                  key={id}
                                  className="rounded-full bg-[#efe7dc] px-2.5 py-0.5 text-[11px] font-medium text-[#382016]"
                                >
                                  {ing?.name ?? id}
                                </span>
                              );
                            })}
                          </div>
                        )}

                        {item.customNotes && (
                          <p className="mt-1.5 text-xs italic text-[#68432f]">
                            Note: {item.customNotes}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#24150f]/12 bg-[#f7f3ec] p-0.5">
                            <button
                              type="button"
                              aria-label="Decrease item quantity"
                              onClick={() =>
                                updateCartQuantity(item.cartItemId, item.quantity - 1)
                              }
                              className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white lg:h-9 lg:w-9"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase item quantity"
                              onClick={() =>
                                updateCartQuantity(item.cartItemId, item.quantity + 1)
                              }
                              className="flex h-11 w-11 items-center justify-center rounded-full text-[#382016] hover:bg-white lg:h-9 lg:w-9"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="text-right">
                            <span className="block text-[11px] text-[#a69b90]">
                              {formatINR(item.unitPrice)} each
                            </span>
                            <span className="font-serif text-xl text-[#24150f] tabular-nums">
                              {formatINR(item.unitPrice * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#24150f]/10 pt-4">
                <span className="text-sm font-medium text-[#68432f]">Total Order Value</span>
                <span className="font-serif text-3xl text-[#24150f] tabular-nums">
                  {formatINR(subtotal)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#24150f]/8 bg-[#efe7dc] p-4 sm:p-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[11px] font-semibold tracking-[0.14em] text-[#68432f] uppercase">
                  WhatsApp Message Preview
                </h3>
                <span className="text-[11px] text-[#68432f]">
                  To: {BUSINESS_CONFIG.whatsapp.displayNumber}
                </span>
              </div>
              <pre className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-[#24150f]/8 bg-white/85 p-3.5 font-mono text-xs leading-relaxed text-[#382016]">
                {previewMessage}
              </pre>
            </div>
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleOrderNow}
              noValidate
              className="glass-light rounded-2xl p-4 sm:p-6"
            >
              <h2 className="font-serif text-2xl text-[#24150f]">Your Details</h2>
              <p className="mt-1 text-xs text-[#68432f]">
                Fill in your details to send this order via WhatsApp.
              </p>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="customerName"
                    className="mb-1.5 block text-xs font-medium text-[#24150f]"
                  >
                    Your Name <span className="text-[#b98b59]">*</span>
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, customerName: e.target.value }))
                    }
                    placeholder="Enter your full name"
                    className="min-h-[46px] w-full rounded-xl border border-[#24150f]/12 bg-white/80 px-3.5 py-2.5 text-base text-[#24150f] placeholder-[#a69b90] focus:border-[#24150f] focus:bg-white focus:outline-none sm:text-sm"
                  />
                  {submitAttempted && validation.errors.customerName && (
                    <p className="mt-1 text-xs text-[#b91c1c]">
                      {validation.errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="customerPhone"
                    className="mb-1.5 block text-xs font-medium text-[#24150f]"
                  >
                    Phone Number (Optional)
                  </label>
                  <input
                    id="customerPhone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, customerPhone: e.target.value }))
                    }
                    placeholder="Mobile number for callback"
                    className="min-h-[46px] w-full rounded-xl border border-[#24150f]/12 bg-white/80 px-3.5 py-2.5 text-base text-[#24150f] placeholder-[#a69b90] focus:border-[#24150f] focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-[#24150f]">
                    Pickup or Delivery
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#efe7dc] p-1">
                    {(
                      [
                        { id: "pickup", label: "Self Pickup" },
                        { id: "delivery", label: "Home Delivery" },
                      ] as const
                    ).map((opt) => {
                      const active = form.fulfillment === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, fulfillment: opt.id }))}
                          className={`min-h-[44px] rounded-lg py-2 text-xs font-semibold transition-all duration-200 ${
                            active
                              ? "bg-white text-[#24150f] shadow-2xs"
                              : "text-[#68432f] hover:text-[#24150f]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {form.fulfillment === "delivery" ? (
                  <div>
                    <label
                      htmlFor="deliveryAddress"
                      className="mb-1.5 block text-xs font-medium text-[#24150f]"
                    >
                      Delivery Address <span className="text-[#b98b59]">*</span>
                    </label>
                    <textarea
                      id="deliveryAddress"
                      rows={3}
                      required
                      value={form.deliveryAddress}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, deliveryAddress: e.target.value }))
                      }
                      placeholder="House/Flat No, Street, Landmark, Area..."
                      className="w-full rounded-xl border border-[#24150f]/12 bg-white/80 px-3.5 py-2.5 text-base text-[#24150f] placeholder-[#a69b90] focus:border-[#24150f] focus:bg-white focus:outline-none sm:text-sm"
                    />
                    {submitAttempted && validation.errors.deliveryAddress && (
                      <p className="mt-1 text-xs text-[#b91c1c]">
                        {validation.errors.deliveryAddress}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl bg-[#efe7dc]/70 p-3 text-xs text-[#68432f]">
                    {BUSINESS_CONFIG.stallDetails.pickupLocationLabel ??
                      BUSINESS_CONFIG.stallDetails.fallbackLocationNote}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="specialInstructions"
                    className="mb-1.5 block text-xs font-medium text-[#24150f]"
                  >
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    id="specialInstructions"
                    rows={2}
                    value={form.specialInstructions}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, specialInstructions: e.target.value }))
                    }
                    placeholder="Preferred pickup time, gift note, allergy request..."
                    className="w-full rounded-xl border border-[#24150f]/12 bg-white/80 px-3.5 py-2.5 text-base text-[#24150f] placeholder-[#a69b90] focus:border-[#24150f] focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#16a34a] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-[#15803d] active:scale-[0.99]"
              >
                <MessageCircle className="h-4 w-4" />
                ORDER NOW VIA WHATSAPP
                <ExternalLink className="h-3.5 w-3.5" />
              </button>

              {whatsappOpened ? (
                <div className="mt-4 rounded-xl border border-[#16a34a]/25 bg-[#f0fdf4] p-4 text-xs leading-relaxed text-[#14532d]">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16a34a]" />
                    <div>
                      <p className="font-semibold">
                        WhatsApp opened for Order {orderId}
                      </p>
                      <p className="mt-1">
                        Your order is <strong>not placed automatically</strong> until you tap{" "}
                        <strong>Send</strong> inside WhatsApp and wait for confirmation from{" "}
                        {BUSINESS_CONFIG.brandName}.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#efe7dc]/70 p-3 text-[11px] leading-relaxed text-[#68432f]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#b98b59]" />
                  <span>
                    Clicking above opens WhatsApp with your pre-filled order. You must tap{" "}
                    <strong>Send</strong> in WhatsApp and wait for shop confirmation. Order
                    history is not stored in an online database on this website.
                  </span>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
