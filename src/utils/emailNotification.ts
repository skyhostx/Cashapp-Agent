import { OrderDetails, CryptoCurrency } from '../types';
import { CRYPTO_GATEWAYS, CONTACT_INFO } from '../data/cryptoGateways';
import { formatUsd, getCartItemUnitPrice } from './pricing';

export const ADMIN_NOTIFICATION_EMAIL = 'onlinespay247@gmail.com';
const FORMSUBMIT_AJAX_URL = `https://formsubmit.co/ajax/${ADMIN_NOTIFICATION_EMAIL}`;

export interface EmailNotificationResult {
  ok: boolean;
  error?: string;
}

export interface ContactFormEmailPayload {
  formName: string;
  customerName: string;
  contactHandle: string;
  customerEmail?: string;
  accountInterest: string;
  quantity?: number | string;
  message: string;
  selectedChannel: 'Email Form' | 'Telegram' | 'WhatsApp';
}

function getCurrentPageUrl(): string {
  if (typeof window !== 'undefined' && window.location?.href) {
    return window.location.href;
  }
  return `https://${CONTACT_INFO.domain}/`;
}

function getFormattedPaymentSummary(crypto: CryptoCurrency, usd: number): string {
  const gw = CRYPTO_GATEWAYS[crypto];
  if (!gw) return `$${usd.toFixed(2)} USD (${crypto})`;

  if (crypto === 'SKRILL') {
    return `$${usd.toFixed(2)} USD (1:1 Skrill Direct Transfer)`;
  }
  if (crypto === 'BANK_USD_ACH' || crypto === 'BANK_USD_SWIFT') {
    return `$${usd.toFixed(2)} USD (Direct Bank Wire / ACH)`;
  }
  if (crypto === 'BANK_EUR') {
    const eur = (usd / gw.rateUsd).toFixed(2);
    return `€${eur} EUR ($${usd.toFixed(2)} USD equiv.)`;
  }
  if (crypto === 'BANK_GBP') {
    const gbp = (usd / gw.rateUsd).toFixed(2);
    return `£${gbp} GBP ($${usd.toFixed(2)} USD equiv.)`;
  }
  if (crypto === 'TRX') {
    return `${usd.toFixed(2)} USDT / ${(usd * 4.2).toFixed(1)} TRX`;
  }
  if (crypto === 'BSC') {
    return `${usd.toFixed(2)} USDT (BEP20) / ${(usd / gw.rateUsd).toFixed(4)} BNB`;
  }
  if (crypto === 'ETH') {
    return `${usd.toFixed(2)} USDT (ERC20) / ${(usd / gw.rateUsd).toFixed(4)} ETH`;
  }
  const amount = (usd / gw.rateUsd).toFixed(5);
  return `${amount} ${crypto}`;
}

async function postToAdminEmail(payload: Record<string, string>): Promise<EmailNotificationResult> {
  try {
    const response = await fetch(FORMSUBMIT_AJAX_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _template: 'table',
        _captcha: 'false',
        ...payload,
      }),
      keepalive: true,
    });

    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}` };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error while sending email notification',
    };
  }
}

/**
 * Sends a complete order summary email to onlinespay247@gmail.com whenever a purchase/order is completed.
 */
export async function sendOrderEmailNotification(
  order: OrderDetails,
  formattedPaymentAmount?: string
): Promise<EmailNotificationResult> {
  const gateway = CRYPTO_GATEWAYS[order.cryptoCurrency];
  const paymentMethodLabel = gateway
    ? `${gateway.name} (${gateway.network})`
    : order.cryptoCurrency;

  const paymentAmountStr =
    formattedPaymentAmount || getFormattedPaymentSummary(order.cryptoCurrency, order.totalAmountUsd);

  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const orderedItemsBreakdown = order.items
    .map((item, index) => {
      const unitPrice = getCartItemUnitPrice(item);
      const variantText = item.variantLabel ? ` | Variant: ${item.variantLabel}` : '';
      return `${index + 1}. ${item.product.name} [${item.product.btcEnabled ? 'BTC Enabled' : 'Non-BTC USD'} | Limit: ${item.product.limitDisplay}${variantText}] — Qty: ${item.quantity} × $${formatUsd(unitPrice)} = $${formatUsd(
        unitPrice * item.quantity
      )} USD`;
    })
    .join('\n');

  const discountSummaryLine =
    order.discountAmountUsd && order.discountAmountUsd > 0
      ? `${order.discountLabel || `${order.discountPercent || 0}% OFF`}: -$${formatUsd(order.discountAmountUsd)} USD`
      : 'None ($0.00)';

  const orderDateFormatted = new Date(order.createdAt || Date.now()).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const fullSummaryText = [
    `=== NEW ORDER SUMMARY — ${CONTACT_INFO.brandName} (${CONTACT_INFO.domain}) ===`,
    `Website: ${CONTACT_INFO.brandName} (https://${CONTACT_INFO.domain})`,
    `Page URL: ${getCurrentPageUrl()}`,
    `Order ID: ${order.orderId}`,
    `Order Date: ${orderDateFormatted}`,
    `--------------------------------------------------`,
    `ORDERED ITEMS (Total Quantity: ${totalQuantity} Account${totalQuantity === 1 ? '' : 's'}):`,
    orderedItemsBreakdown,
    `--------------------------------------------------`,
    order.subtotalUsd ? `Subtotal: $${formatUsd(order.subtotalUsd)} USD` : '',
    `Discount Applied: ${discountSummaryLine}`,
    order.promoCode ? `Promo Code Used: ${order.promoCode}` : '',
    `Total Order Amount: $${formatUsd(order.totalAmountUsd)} USD`,
    `Payment Method: ${paymentMethodLabel}`,
    `Payment Amount: ${paymentAmountStr}`,
    `Receiving Wallet / Account: ${order.walletAddress || gateway?.address || 'N/A'}`,
    `TXID / Payment Reference: ${order.txHash || 'Submitted'}`,
    `--------------------------------------------------`,
    `Customer Delivery Email: ${order.customerEmail}`,
    `Customer Telegram / WhatsApp: ${order.telegramOrWhatsapp}`,
    `Estimated Delivery: ${order.deliveryEta || '5 - 15 Minutes'}`,
    `Status: Payment Confirmed & Queued for Delivery`,
  ]
    .filter(Boolean)
    .join('\n');

  return postToAdminEmail({
    _subject: `[${CONTACT_INFO.brandName}] New Order ${order.orderId} — $${formatUsd(order.totalAmountUsd)} USD (${order.cryptoCurrency})`,
    _replyto: order.customerEmail,
    'Website Name': `${CONTACT_INFO.brandName} (https://${CONTACT_INFO.domain})`,
    'Submission Type': 'New Order / Purchase',
    'Order ID': order.orderId,
    'Order Date & Time': orderDateFormatted,
    'Ordered Items': orderedItemsBreakdown,
    'Total Quantity': `${totalQuantity} Account${totalQuantity === 1 ? '' : 's'}`,
    'Subtotal (USD)': `$${formatUsd(order.subtotalUsd || order.totalAmountUsd)} USD`,
    'Discount / Promo': discountSummaryLine,
    'Total Amount (USD)': `$${formatUsd(order.totalAmountUsd)} USD`,
    'Payment Method': paymentMethodLabel,
    'Payment Amount': paymentAmountStr,
    'Receiving Wallet / Account': order.walletAddress || gateway?.address || 'N/A',
    'TXID / Payment Proof': order.txHash || 'Submitted',
    'Customer Delivery Email': order.customerEmail,
    'Customer Telegram / WhatsApp': order.telegramOrWhatsapp,
    'Delivery ETA': order.deliveryEta || '5 - 15 Minutes',
    'Page URL': getCurrentPageUrl(),
    'Complete Order Summary': fullSummaryText,
  });
}

/**
 * Sends a complete form submission summary email to onlinespay247@gmail.com whenever any contact/inquiry form is submitted.
 */
export async function sendFormSubmissionEmailNotification(
  data: ContactFormEmailPayload
): Promise<EmailNotificationResult> {
  const submittedAt = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium',
  });

  const fullSummaryText = [
    `=== NEW FORM SUBMISSION — ${CONTACT_INFO.brandName} (${CONTACT_INFO.domain}) ===`,
    `Website: ${CONTACT_INFO.brandName} (https://${CONTACT_INFO.domain})`,
    `Form Name: ${data.formName}`,
    `Submitted At: ${submittedAt}`,
    `Selected Channel: ${data.selectedChannel}`,
    `Customer Name: ${data.customerName || 'Not provided'}`,
    `Telegram / WhatsApp: ${data.contactHandle || 'Not provided'}`,
    data.customerEmail ? `Customer Email: ${data.customerEmail}` : '',
    `Interested Product / Category: ${data.accountInterest || 'Not specified'}`,
    data.quantity ? `Quantity: ${data.quantity}` : '',
    `Message / Details: ${data.message || 'No additional message'}`,
    `Page URL: ${getCurrentPageUrl()}`,
  ]
    .filter(Boolean)
    .join('\n');

  const payload: Record<string, string> = {
    _subject: `[${CONTACT_INFO.brandName}] New ${data.formName} from ${data.customerName || 'Website Visitor'}`,
    'Website Name': `${CONTACT_INFO.brandName} (https://${CONTACT_INFO.domain})`,
    'Submission Type': data.formName,
    'Submitted At': submittedAt,
    'Channel Used': data.selectedChannel,
    'Customer Name': data.customerName || 'Not provided',
    'Telegram / WhatsApp': data.contactHandle || 'Not provided',
    'Interested Product / Category': data.accountInterest || 'Not specified',
    'Quantity': data.quantity ? String(data.quantity) : '1',
    'Message / Inquiry Details': data.message || 'No additional message',
    'Page URL': getCurrentPageUrl(),
    'Complete Summary': fullSummaryText,
  };

  if (data.customerEmail) {
    payload._replyto = data.customerEmail;
    payload['Customer Email'] = data.customerEmail;
  }

  return postToAdminEmail(payload);
}
