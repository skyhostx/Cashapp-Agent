import { AccountProduct, CartItem, ProductVariant } from '../types';

export const OFFICIAL_PROMO_CODE = 'CASHAPP10';
export const VALID_PROMO_CODES = ['CASHAPP10', 'VIP10', 'AGENT10', 'SAVE10', 'BULK10'] as const;
export const NO_DISCOUNT_MAX_USD = 50;
export const PROMO_MIN_ORDER_USD = 500;
export const PROMO_DISCOUNT_PERCENT = 10;
export const MAX_AUTO_DISCOUNT_PERCENT = 3;

export const DEFAULT_PRODUCT_VARIANTS: ProductVariant[] = [
  {
    id: 'standard',
    label: 'Standard Verified',
    shortLabel: 'Standard',
    priceDelta: 0,
    badge: 'Base',
  },
  {
    id: 'aged-card',
    label: 'Aged 2022 + Cash Card PIN',
    shortLabel: 'Aged + Card',
    priceDelta: 25,
    badge: '+$25',
  },
  {
    id: 'business-pro',
    label: 'Business Pro + Full Tax Docs',
    shortLabel: 'Business Pro',
    priceDelta: 55,
    badge: '+$55',
  },
];

export function getProductVariants(product: AccountProduct): ProductVariant[] {
  return product.variants && product.variants.length > 0
    ? product.variants
    : DEFAULT_PRODUCT_VARIANTS;
}

export function getDefaultVariant(product: AccountProduct): ProductVariant {
  return getProductVariants(product)[0];
}

export function buildCartKey(productId: string, variantId: string): string {
  return `${productId}::${variantId || 'standard'}`;
}

export function getCartItemUnitPrice(item: CartItem): number {
  if (typeof item.unitPrice === 'number' && !Number.isNaN(item.unitPrice)) {
    return item.unitPrice;
  }
  return item.product.price;
}

export function normalizeCartItem(raw: Partial<CartItem> & { product: AccountProduct; quantity: number }): CartItem {
  const defaultVariant = getDefaultVariant(raw.product);
  const variantId = raw.variantId || defaultVariant.id;
  const matchedVariant =
    getProductVariants(raw.product).find((v) => v.id === variantId) || defaultVariant;
  const variantLabel = raw.variantLabel || matchedVariant.label;
  const unitPrice =
    typeof raw.unitPrice === 'number' && !Number.isNaN(raw.unitPrice)
      ? raw.unitPrice
      : raw.product.price + matchedVariant.priceDelta;
  const cartKey = raw.cartKey || buildCartKey(raw.product.id, variantId);

  return {
    cartKey,
    product: raw.product,
    variantId,
    variantLabel,
    unitPrice,
    quantity: Math.max(1, Number(raw.quantity) || 1),
  };
}

export function createCartItem(
  product: AccountProduct,
  variant?: ProductVariant,
  quantity = 1
): CartItem {
  const selectedVariant = variant || getDefaultVariant(product);
  return {
    cartKey: buildCartKey(product.id, selectedVariant.id),
    product,
    variantId: selectedVariant.id,
    variantLabel: selectedVariant.label,
    unitPrice: product.price + selectedVariant.priceDelta,
    quantity: Math.max(1, quantity),
  };
}

export function formatUsd(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  return Number.isInteger(rounded) ? rounded.toLocaleString() : rounded.toFixed(2);
}

/**
 * Automatic discount rules (without promo code):
 * - Subtotal <= $50: 0% (no discount)
 * - Subtotal $50.01 – $200: 1% automatic discount
 * - Subtotal $200.01 – $350: 2% automatic discount
 * - Subtotal > $350: 3% automatic discount (strictly capped at 3% max)
 */
export function getAutoDiscountPercent(subtotalUsd: number): number {
  if (subtotalUsd <= NO_DISCOUNT_MAX_USD) {
    return 0;
  }
  if (subtotalUsd <= 200) {
    return 1;
  }
  if (subtotalUsd <= 350) {
    return 2;
  }
  return MAX_AUTO_DISCOUNT_PERCENT;
}

export function isValidPromoCode(code: string): boolean {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return false;
  return (VALID_PROMO_CODES as readonly string[]).includes(normalized);
}

export interface OrderPricingBreakdown {
  subtotalUsd: number;
  autoDiscountPercent: number;
  promoEligible: boolean;
  promoApplied: boolean;
  promoCode: string | null;
  promoError: string | null;
  amountNeededForPromo: number;
  discountPercent: number;
  discountAmountUsd: number;
  discountLabel: string;
  finalTotalUsd: number;
}

/**
 * Unified pricing engine used across CartDrawer, CryptoCheckoutModal, BulkOrderConfigurator, and App.
 * Rules:
 * 1. Orders <= $50: 0% discount (no auto discount, no promo code).
 * 2. Orders > $50 and <= $500: Automatic discount up to 3% max (1% / 2% / 3%). Promo code is blocked.
 * 3. Orders > $500: Promo code (CASHAPP10) unlocks 10% OFF. Without promo code, auto discount remains capped at 3%.
 */
export function calculateOrderPricing(
  subtotalUsd: number,
  promoCodeInput?: string | null
): OrderPricingBreakdown {
  const cleanSubtotal = Math.max(0, Math.round(subtotalUsd * 100) / 100);
  const autoDiscountPercent = getAutoDiscountPercent(cleanSubtotal);
  const promoEligible = cleanSubtotal > PROMO_MIN_ORDER_USD;
  const amountNeededForPromo = promoEligible
    ? 0
    : Math.max(
        0.01,
        Math.round(
          (PROMO_MIN_ORDER_USD - cleanSubtotal + (Number.isInteger(cleanSubtotal) ? 1 : 0.01)) * 100
        ) / 100
      );

  const normalizedInput = (promoCodeInput || '').trim().toUpperCase();

  let promoApplied = false;
  let promoCode: string | null = null;
  let promoError: string | null = null;

  if (normalizedInput) {
    if (!isValidPromoCode(normalizedInput)) {
      promoError = `Invalid promo code. Use ${OFFICIAL_PROMO_CODE} for 10% OFF on orders above $${PROMO_MIN_ORDER_USD}.`;
    } else if (!promoEligible) {
      promoError = `Promo code ${normalizedInput} only works on orders above $${PROMO_MIN_ORDER_USD}. Add $${formatUsd(
        amountNeededForPromo
      )} more to unlock 10% OFF.`;
    } else {
      promoApplied = true;
      promoCode = normalizedInput;
    }
  }

  const discountPercent = promoApplied ? PROMO_DISCOUNT_PERCENT : autoDiscountPercent;
  const discountAmountUsd =
    discountPercent > 0
      ? Math.round(cleanSubtotal * (discountPercent / 100) * 100) / 100
      : 0;
  const finalTotalUsd = Math.max(
    0,
    Math.round((cleanSubtotal - discountAmountUsd) * 100) / 100
  );

  let discountLabel = 'No Discount';
  if (promoApplied && promoCode) {
    discountLabel = `Promo Code ${promoCode} (${PROMO_DISCOUNT_PERCENT}% OFF)`;
  } else if (discountPercent > 0) {
    discountLabel = `Auto Order Discount (${discountPercent}% OFF)`;
  }

  return {
    subtotalUsd: cleanSubtotal,
    autoDiscountPercent,
    promoEligible,
    promoApplied,
    promoCode,
    promoError,
    amountNeededForPromo,
    discountPercent,
    discountAmountUsd,
    discountLabel,
    finalTotalUsd,
  };
}
