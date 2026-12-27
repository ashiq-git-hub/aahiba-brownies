import { z } from "zod";
import { BUSINESS_CONFIG } from "@/config/business";
import { formatINR, getFinishById, getIngredientById } from "@/lib/pricing";
import { CartItem, CheckoutFormState } from "@/types/brownie";

/**
 * Strips invisible control/bidi characters and WhatsApp formatting markers
 * so user-supplied strings cannot spoof message sections or totals.
 */
export function sanitizeOrderText(value: string, allowNewlines = false): string {
  const withoutControl = value.replace(/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E]/g, "");
  const normalizedSpace = allowNewlines
    ? withoutControl.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n")
    : withoutControl.replace(/[\r\n]+/g, " ");
  return normalizedSpace.replace(/[*_~`]/g, "").trim();
}

export const checkoutFormSchema = z
  .object({
    customerName: z
      .string()
      .transform((s) => sanitizeOrderText(s, false))
      .pipe(
        z
          .string()
          .min(2, "Please enter your name (at least 2 characters).")
          .max(80, "Name must be 80 characters or fewer.")
      ),
    customerPhone: z
      .string()
      .transform((s) => sanitizeOrderText(s, false))
      .refine(
        (s) => s === "" || /^[+\d()\s-]{7,20}$/.test(s),
        "Please enter a valid contact phone number."
      ),
    fulfillment: z.enum(["pickup", "delivery"]),
    deliveryAddress: z
      .string()
      .transform((s) => sanitizeOrderText(s, true))
      .pipe(z.string().max(240, "Delivery address must be 240 characters or fewer.")),
    specialInstructions: z
      .string()
      .transform((s) => sanitizeOrderText(s, true))
      .pipe(z.string().max(240, "Special instructions must be 240 characters or fewer.")),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillment === "delivery" && data.deliveryAddress.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message: "Please enter your full delivery address.",
      });
    }
  });

/**
 * Generates a unique, unpredictable order reference: BRW-YYYYMMDD-XXXX
 */
export function generateOrderReference(date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");

  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 4; i++) {
      suffix += chars[bytes[i] % chars.length];
    }
  } else {
    for (let i = 0; i < 4; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
  }

  return `BRW-${yyyy}${mm}${dd}-${suffix}`;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof CheckoutFormState | "items", string>>;
}

export function validateCheckoutOrder(
  form: CheckoutFormState,
  items: CartItem[]
): CheckoutValidationResult {
  const errors: Partial<Record<keyof CheckoutFormState | "items", string>> = {};

  if (!items.length) {
    errors.items = "Please add at least one brownie to your order before checking out.";
  }

  const parsed = checkoutFormSchema.safeParse(form);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CheckoutFormState | undefined;
      if (key && !errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatWhatsAppOrderMessage(params: {
  orderId: string;
  items: CartItem[];
  totalAmount: number;
  form: CheckoutFormState;
}): string {
  const { orderId, items, totalAmount, form } = params;
  const safeName = sanitizeOrderText(form.customerName, false) || "Customer";
  const rawSafePhone = sanitizeOrderText(form.customerPhone, false);
  const safePhone = /^[+\d()\s-]{7,20}$/.test(rawSafePhone) ? rawSafePhone : "";
  const safeAddress = sanitizeOrderText(form.deliveryAddress, true);
  const safeInstructions = sanitizeOrderText(form.specialInstructions, true);
  const safeOrderId = sanitizeOrderText(orderId, false);

  const lines: string[] = [];

  lines.push(`*${BUSINESS_CONFIG.brandName.toUpperCase()} — NEW ORDER*`);
  lines.push(`Order Ref: *${safeOrderId}*`);
  lines.push("");
  lines.push(`*Customer:* ${safeName}`);
  if (safePhone) {
    lines.push(`*Contact:* ${safePhone}`);
  }
  lines.push(
    `*Fulfillment:* ${form.fulfillment === "delivery" ? "Home Delivery" : "Self Pickup"}`
  );
  if (form.fulfillment === "delivery" && safeAddress) {
    lines.push(`*Delivery Address:* ${safeAddress}`);
  }
  lines.push("");
  lines.push("*Order Items:*");

  items.forEach((item, idx) => {
    const qty = Math.min(50, Math.max(1, Math.floor(item.quantity) || 1));
    const unit = Math.max(0, Number(item.unitPrice) || 0);
    const lineTotal = unit * qty;

    lines.push(
      `${idx + 1}. *${sanitizeOrderText(item.name, false)}* (${sanitizeOrderText(item.variantLabel, false)}) x ${qty}`
    );
    lines.push(`   Unit: ${formatINR(unit)} | Subtotal: ${formatINR(lineTotal)}`);

    if (item.finishId) {
      const finish = getFinishById(item.finishId);
      lines.push(`   Bake Finish: ${finish.name}`);
    }

    if (item.selectedToppingIds.length > 0) {
      const toppingNames = item.selectedToppingIds
        .map((id) => sanitizeOrderText(getIngredientById(id)?.name ?? id, false))
        .join(", ");
      lines.push(`   Toppings: ${toppingNames}`);
    } else if (item.type === "custom") {
      lines.push("   Toppings: Plain (No extra toppings)");
    }

    if (item.customNotes?.trim()) {
      lines.push(`   Item Note: ${sanitizeOrderText(item.customNotes, false)}`);
    }
  });

  lines.push("");
  lines.push(`*TOTAL ORDER VALUE: ${formatINR(Math.max(0, totalAmount))}*`);

  if (safeInstructions) {
    lines.push("");
    lines.push(`*Special Instructions:* ${safeInstructions}`);
  }

  lines.push("");
  lines.push("_Sent via Aahiba Brownies. Please confirm availability & timing._");

  return lines.join("\n");
}

export function buildWhatsAppOrderUrl(message: string): string {
  const digits = BUSINESS_CONFIG.whatsapp.rawDigits.replace(/\D/g, "");
  if (!/^\d{10,15}$/.test(digits)) {
    throw new Error("Invalid WhatsApp business phone configuration.");
  }
  const encoded = encodeURIComponent(message.slice(0, 2800));
  return `https://wa.me/${digits}?text=${encoded}`;
}
