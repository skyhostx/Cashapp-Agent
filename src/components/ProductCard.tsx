import React, { useState } from 'react';
import { AccountProduct, ProductVariant } from '../types';
import { isModifiedClick, getProductUrl } from '../utils/navigation';
import { getProductVariants } from '../utils/pricing';
import { 
  Bitcoin, 
  Check, 
  ShieldCheck, 
  Zap, 
  ChevronDown, 
  ChevronUp, 
  ShoppingBag, 
  CreditCard,
  Lock,
  ArrowRight,
  Key,
  Tag as TagIcon,
  FileText,
  Eye,
  Layers
} from 'lucide-react';
import { ProductDetailsModal } from './ProductDetailsModal';

interface ProductCardProps {
  product: AccountProduct;
  onBuyNow: (product: AccountProduct, variant?: ProductVariant) => void;
  onAddToCart: (product: AccountProduct, variant?: ProductVariant) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onBuyNow,
  onAddToCart
}) => {
  const variants = getProductVariants(product);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(variants[0]);
  const [showSpecs, setShowSpecs] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  const isBtc = product.btcEnabled;
  const effectivePrice = product.price + selectedVariant.priceDelta;

  return (
    <>
      <div
        id={product.id}
        data-card-id={`product-card-${product.id}`}
        className={`relative h-full rounded-3xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden group scroll-mt-28 ${
          product.isPopular
            ? 'bg-gradient-to-b from-[#14231b] via-[#0e161c] to-[#0a0f13] border-2 border-[#00D632] shadow-2xl shadow-[#00D632]/20 ring-1 ring-[#00D632]/40 animate-emerald-glow'
            : 'bg-[#0d141b] border border-slate-800 hover:border-emerald-700/60 shadow-xl hover:shadow-2xl'
        }`}
      >
        {/* Top Banner Tag */}
        {product.tag && (
          <div className="absolute top-4 right-4 z-10">
            <span
              className={`text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-md ${
                product.isPopular
                  ? 'bg-[#00D632] text-black ring-2 ring-black/40'
                  : isBtc
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-emerald-950 text-emerald-300 border border-emerald-700/50'
              }`}
            >
              {product.tag}
            </span>
          </div>
        )}

        <div className="p-6 sm:p-7 space-y-4">
          {/* Category & Stock Badge */}
          <div className="flex items-center gap-2 flex-wrap pr-16">
            {isBtc ? (
              <a
                href="/buy-btc-enabled-cashapp-accounts"
                onClick={(e) => {
                  if (isModifiedClick(e)) return;
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F7931A]/15 text-[#F7931A] border border-[#F7931A]/30 text-xs font-bold hover:bg-[#F7931A]/25 transition-colors"
              >
                <Bitcoin className="w-3.5 h-3.5" />
                BTC Enabled
              </a>
            ) : (
              <a
                href="/buy-non-btc-cashapp-accounts"
                onClick={(e) => {
                  if (isModifiedClick(e)) return;
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-700/40 text-xs font-bold hover:bg-emerald-900/60 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#00D632]" />
                USD Verified (Non-BTC)
              </a>
            )}
            <span className="text-xs text-slate-400 font-medium">Instant Stock</span>
          </div>

          {/* Product Title */}
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight font-['Outfit',sans-serif] group-hover:text-[#00D632] transition-colors">
              <a
                href={getProductUrl(product)}
                onClick={(e) => {
                  if (isModifiedClick(e)) return;
                  e.preventDefault();
                  setIsDetailsModalOpen(true);
                }}
                className="hover:underline"
              >
                {product.name}
              </a>
            </h3>

            {/* Product Short Description */}
            <p className="text-xs text-slate-300 mt-2 leading-relaxed font-medium">
              {product.shortDesc}
            </p>
          </div>

          {/* Product Tags Strip */}
          {product.tags && product.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {product.tags.slice(0, 4).map((t, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 rounded-md bg-slate-900/90 border border-slate-800 text-[10px] font-semibold text-slate-400"
                >
                  #{t.replace(/\s+/g, '-')}
                </span>
              ))}
            </div>
          )}

          {/* Product Focus Keyword Pill */}
          {product.focusKeyword && (
            <div className="p-2 rounded-xl bg-black/40 border border-slate-800/80 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 text-slate-400 font-medium truncate">
                <Key className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="text-slate-500 font-semibold shrink-0">Focus:</span>
                <span className="text-emerald-300/90 font-mono text-[10px] truncate">{product.focusKeyword}</span>
              </div>
              <a
                href={getProductUrl(product)}
                onClick={(e) => {
                  if (isModifiedClick(e)) return;
                  e.preventDefault();
                  setIsDetailsModalOpen(true);
                }}
                className="text-[#00D632] hover:underline text-[10px] font-bold shrink-0 flex items-center gap-0.5 cursor-pointer"
                title="View Full Product Dossier & SEO specs"
              >
                <Eye className="w-3 h-3" />
                <span>Quick View</span>
              </a>
            </div>
          )}

          {/* Pricing Display */}
          <div className="p-4 rounded-2xl bg-black/50 border border-slate-800 flex items-baseline justify-between">
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Account Price</div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl sm:text-4xl font-black text-white font-['Outfit',sans-serif]">
                  ${effectivePrice}
                </span>
                <span className="text-xs font-bold text-[#00D632]">USD</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Sending Limit</div>
              <div className="text-sm font-black text-emerald-400 font-mono">
                {product.limitDisplay}
              </div>
            </div>
          </div>

          {/* Account Variant Selector */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1">
                <Layers className="w-3 h-3 text-[#00D632]" />
                Select Account Variant
              </span>
              <span className="text-emerald-300 font-semibold normal-case tracking-normal truncate max-w-[160px]">
                {selectedVariant.label}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {variants.map((variant) => {
                const isSelected = selectedVariant.id === variant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-2 py-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-950/90 border-[#00D632] text-white shadow-sm shadow-[#00D632]/20 ring-1 ring-[#00D632]/50'
                        : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-[10px] font-extrabold leading-tight truncate">
                      {variant.shortLabel}
                    </div>
                    <div className={`text-[10px] font-mono font-bold mt-0.5 ${isSelected ? 'text-[#00D632]' : 'text-slate-500'}`}>
                      ${product.price + variant.priceDelta}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Checklist */}
          <div className="space-y-2 pt-1">
            {product.features.slice(0, 4).map((feat, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                <div className="p-0.5 rounded-full bg-[#00D632]/20 text-[#00D632] shrink-0 mt-0.5">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
                <span className="leading-snug">{feat}</span>
              </div>
            ))}
          </div>

          {/* Expandable Product Full Description */}
          {showFullDesc && (
            <div className="p-4 rounded-2xl bg-slate-900/95 border border-emerald-900/60 text-xs space-y-2 animate-in fade-in">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#00D632] uppercase tracking-wider border-b border-slate-800 pb-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>Full Product Description</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                {product.description}
              </p>
            </div>
          )}

          {/* Expandable Specifications Sheet */}
          {showSpecs && (
            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-xs space-y-2 animate-in fade-in">
              <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider border-b border-slate-700 pb-1">
                Technical Verification Specs
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400">Daily Max:</span>{' '}
                  <strong className="text-white">{product.specs.dailyLimit}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Monthly:</span>{' '}
                  <strong className="text-white">{product.specs.monthlyLimit}</strong>
                </div>
                <div>
                  <span className="text-slate-400">BTC Transfer:</span>{' '}
                  <strong className={isBtc ? 'text-[#00D632]' : 'text-slate-400'}>
                    {product.specs.btcWithdrawal}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Direct Deposit:</span>{' '}
                  <strong className="text-white">{product.specs.directDeposit}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400">Documents:</span>{' '}
                  <strong className="text-emerald-300">{product.specs.documents}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Toggle Buttons for Description and Specs */}
          <div className="flex items-center justify-between text-xs font-semibold pt-1 border-t border-slate-800/80">
            <button
              onClick={() => setShowFullDesc(!showFullDesc)}
              className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors py-1 cursor-pointer"
            >
              <span>{showFullDesc ? 'Hide Description' : 'Read Full Description'}</span>
              {showFullDesc ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => setShowSpecs(!showSpecs)}
              className="text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors py-1 cursor-pointer"
            >
              <span>{showSpecs ? 'Hide Specs' : 'View Specs'}</span>
              {showSpecs ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Card Actions */}
        <div className="p-6 sm:p-7 pt-0 space-y-2.5">
          <a
            id={`buy-now-btn-${product.id}`}
            href={getProductUrl(product)}
            onClick={(e) => {
              if (isModifiedClick(e)) return;
              e.preventDefault();
              onBuyNow(product, selectedVariant);
            }}
            className="btn-shimmer w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#00A827] via-[#00D632] to-[#00FF44] hover:from-[#00B82B] hover:to-[#00FF55] text-black font-black text-sm shadow-lg shadow-[#00D632]/25 hover:shadow-[#00D632]/40 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Zap className="w-4 h-4 fill-black" />
            <span>Buy Now &bull; ${effectivePrice} (Crypto)</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </a>

          <div className="grid grid-cols-2 gap-2">
            <button
              id={`add-cart-btn-${product.id}`}
              type="button"
              onClick={() => onAddToCart(product, selectedVariant)}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-slate-600 text-slate-200 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-slate-400" />
              <span>Add to Cart</span>
            </button>

            <a
              href={getProductUrl(product)}
              onClick={(e) => {
                if (isModifiedClick(e)) return;
                e.preventDefault();
                setIsDetailsModalOpen(true);
              }}
              className="py-2.5 px-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-emerald-300 font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#00D632]" />
              <span>Full Details</span>
            </a>
          </div>
        </div>
      </div>

      {/* Full Product Details Modal */}
      <ProductDetailsModal
        product={product}
        initialVariant={selectedVariant}
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        onBuyNow={onBuyNow}
        onAddToCart={onAddToCart}
      />
    </>
  );
};

