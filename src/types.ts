export type AccountCategory = 'btc-enabled' | 'non-btc';

export type PageView = 
  | 'home' 
  | 'blog'
  | 'all-accounts' 
  | 'btc-accounts' 
  | 'non-btc-accounts' 
  | 'faq' 
  | 'contact' 
  | 'safety-guide' 
  | 'bulk-orders'
  | 'sitemap'
  | 'product'
  | 'not-found';

export interface ProductVariant {
  id: string;
  label: string;
  shortLabel: string;
  priceDelta: number;
  badge?: string;
}

export interface AccountProduct {
  id: string;
  name: string;
  category: AccountCategory;
  price: number;
  limitDisplay: string;
  limitValue: number;
  btcEnabled: boolean;
  tag?: string; // Product Primary Tag (e.g. 'Popular Starter', 'Best Value')
  tags: string[]; // Product Tags array (e.g. ['BTC Enabled', '4k Limit', 'SSN Verified', 'Aged US Account'])
  focusKeyword: string; // Product Focus Keyword for SEO & catalog classification
  shortDesc: string; // Product Short Description
  description: string; // Product Full Description
  isPopular?: boolean;
  variants?: ProductVariant[];
  features: string[];
  specs: {
    dailyLimit: string;
    weeklyLimit: string;
    monthlyLimit: string;
    btcWithdrawal: string;
    cashCard: string;
    directDeposit: string;
    documents: string;
  };
}

export type CryptoCurrency = 
  | 'BSC' 
  | 'TRX' 
  | 'ETH' 
  | 'SOL' 
  | 'BTC' 
  | 'LTC' 
  | 'DOGE' 
  | 'SKRILL'
  | 'BANK_USD_ACH'
  | 'BANK_USD_SWIFT'
  | 'BANK_EUR'
  | 'BANK_GBP';

export interface BankTransferDetails {
  accountTitle: string;
  accountType: string;
  currency: 'USD' | 'EUR' | 'GBP';
  iban?: string;
  swiftBic?: string;
  sortCode?: string;
  accountNumber?: string;
  routingAch?: string;
  routingWire?: string;
  bankName: string;
  bankAddress: string;
  partnerBankName?: string;
  partnerBankAddress?: string;
  partnerSwiftBic?: string;
  notes?: string;
}

export interface CryptoGateway {
  id: CryptoCurrency;
  name: string;
  network: string;
  address: string;
  rateUsd: number; // approximate rate for conversion
  iconColor: string;
  badge: string;
  memoRequired?: boolean;
  instruction: string;
  type?: 'crypto' | 'fiat-wallet' | 'bank-transfer';
  bankDetails?: BankTransferDetails;
}

export interface CartItem {
  cartKey: string; // Unique key combining product.id + variantId so multiple variants of the same product show separately
  product: AccountProduct;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderDetails {
  orderId: string;
  createdAt: string;
  items: CartItem[];
  subtotalUsd?: number;
  discountPercent?: number;
  discountAmountUsd?: number;
  discountLabel?: string;
  promoCode?: string;
  totalAmountUsd: number;
  cryptoCurrency: CryptoCurrency;
  cryptoAmount: number;
  walletAddress: string;
  customerEmail: string;
  telegramOrWhatsapp: string;
  txHash?: string;
  status: 'pending_payment' | 'verifying' | 'delivering' | 'completed';
  deliveryEta: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  rating: number;
  accountBought: string;
  date: string;
  review: string;
  verifiedPurchase: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'General' | 'Payments' | 'Verification' | 'Security';
}
