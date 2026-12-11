import { PageView } from '../types';

export const SITE_ORIGIN = 'https://cashappagent.com';

export interface PageRouteInfo {
  page: PageView;
  path: string;
  fullUrl: string;
  title: string;
  label: string;
}

export const PAGE_ROUTES: Record<PageView, PageRouteInfo> = {
  home: {
    page: 'home',
    path: '/',
    fullUrl: `${SITE_ORIGIN}/`,
    title: 'Buy Verified Cash App Accounts | BTC & Non-BTC - CashappAgent',
    label: 'Home'
  },
  blog: {
    page: 'blog',
    path: '/blog',
    fullUrl: `${SITE_ORIGIN}/blog`,
    title: 'Official Blog & Guides | CashappAgent',
    label: 'Blog'
  },
  'all-accounts': {
    page: 'all-accounts',
    path: '/buy-verified-cashapp-accounts',
    fullUrl: `${SITE_ORIGIN}/buy-verified-cashapp-accounts`,
    title: 'Buy Verified Cash App Accounts | CashappAgent',
    label: 'All Accounts'
  },
  'btc-accounts': {
    page: 'btc-accounts',
    path: '/buy-btc-enabled-cashapp-accounts',
    fullUrl: `${SITE_ORIGIN}/buy-btc-enabled-cashapp-accounts`,
    title: 'Buy BTC Enabled Cash App Accounts | CashappAgent',
    label: 'BTC Enabled'
  },
  'non-btc-accounts': {
    page: 'non-btc-accounts',
    path: '/buy-non-btc-cashapp-accounts',
    fullUrl: `${SITE_ORIGIN}/buy-non-btc-cashapp-accounts`,
    title: 'Buy Non-BTC Cash App Accounts | CashappAgent',
    label: 'Non-BTC'
  },
  'safety-guide': {
    page: 'safety-guide',
    path: '/safety-guide',
    fullUrl: `${SITE_ORIGIN}/safety-guide`,
    title: '7-Day Anti-Ban Warmup Blueprint | CashappAgent',
    label: 'Safety Guide'
  },
  'bulk-orders': {
    page: 'bulk-orders',
    path: '/bulk-orders',
    fullUrl: `${SITE_ORIGIN}/bulk-orders`,
    title: 'Agency Wholesale & Bulk Bundles | CashappAgent',
    label: 'Bulk Orders'
  },
  faq: {
    page: 'faq',
    path: '/faq',
    fullUrl: `${SITE_ORIGIN}/faq`,
    title: 'Frequently Asked Questions & Warranty | CashappAgent',
    label: 'FAQ'
  },
  contact: {
    page: 'contact',
    path: '/contact',
    fullUrl: `${SITE_ORIGIN}/contact`,
    title: 'Official 24/7 Support Desk | CashappAgent',
    label: 'Contact'
  },
  sitemap: {
    page: 'sitemap',
    path: '/sitemap',
    fullUrl: `${SITE_ORIGIN}/sitemap`,
    title: 'Website Sitemap & Page Index | CashappAgent',
    label: 'Sitemap'
  },
  product: {
    page: 'product',
    path: '/product/btc-4k',
    fullUrl: `${SITE_ORIGIN}/product/btc-4k`,
    title: 'Verified Cash App Account Details | CashappAgent',
    label: 'Product'
  },
  'not-found': {
    page: 'not-found',
    path: '/404',
    fullUrl: `${SITE_ORIGIN}/404`,
    title: '404 - Page Not Found | CashappAgent',
    label: '404 Not Found'
  }
};

/**
 * Cleans and canonicalizes any query redirects or hash-based URLs into clean SEO URLs.
 * Converts /?/some-page or /?p=/some-page or /#some-page into clean /some-page immediately
 */
export function cleanAndNormalizeUrl(): void {
  if (typeof window === 'undefined') return;

  try {
    const l = window.location;
    // 1. Check for query redirect like /?/buy-non-btc-cashapp-accounts
    if (l.search && (l.search.startsWith('?/') || l.search.startsWith('?p=/') || l.search[1] === '/')) {
      const raw = l.search.replace(/^\?(p=)?\/?/, '/');
      const parts = raw.split('&');
      const cleanPath = '/' + parts[0].replace(/^\/+/, '').replace(/~and~/g, '&');
      const remainingQuery = parts.slice(1).map(s => s.replace(/~and~/g, '&')).join('&');
      const targetUrl = cleanPath + (remainingQuery ? '?' + remainingQuery : '') + l.hash;
      window.history.replaceState(null, '', targetUrl);
      return;
    }

    // 2. Check if root path has a page route in hash like /#buy-non-btc-cashapp-accounts
    if (l.pathname === '/' || l.pathname === '') {
      const hash = (l.hash || '').replace(/^#\/?/, '').toLowerCase();
      for (const [key, route] of Object.entries(PAGE_ROUTES)) {
        if (key !== 'home' && (hash === key || hash === route.path.replace(/^\//, ''))) {
          window.history.replaceState(null, '', route.path);
          return;
        }
      }
    }
  } catch {
    // Ignore restrictions
  }
}

/**
 * Determine page from pathname or hash. If path or hash is not recognized, safely defaults to 'home'.
 */
export function getPageFromLocation(): PageView {
  if (typeof window === 'undefined') return 'home';

  try {
    // Normalize and clean address bar URL immediately
    cleanAndNormalizeUrl();

    let rawPath = (window.location.pathname || '/').toLowerCase().replace(/\/$/, '') || '/';
    const rawHash = (window.location.hash || '').toLowerCase().replace(/^#\/?/, '').replace(/\/$/, '');

    // Support SPA redirect query parameters (e.g. /?/some-page)
    if (window.location.search && (window.location.search.startsWith('?/') || window.location.search.startsWith('?p=/') || window.location.search[1] === '/')) {
      const raw = window.location.search.replace(/^\?(p=)?\/?/, '/');
      const parts = raw.split('&');
      const queryPath = parts[0].replace(/^\/+/, '').replace(/~and~/g, '&');
      if (queryPath) {
        rawPath = ('/' + queryPath).toLowerCase().replace(/\/$/, '') || '/';
      }
    }

    // Explicit 404 / not-found checks
    if (rawPath === '/404' || rawPath === '/not-found' || rawHash === '404' || rawHash === 'not-found') {
      return 'not-found';
    }

    // Direct product URL handling (e.g. /product/btc-4k)
    if (rawPath.startsWith('/product/') || rawPath.startsWith('/products/')) {
      return 'product';
    }

    // Check pathname routes
    if (rawPath === '/blog' || rawPath.endsWith('/blog') || rawPath.startsWith('/blog/')) return 'blog';
    if (rawPath.includes('buy-verified-cashapp-accounts') || rawPath.includes('all-accounts')) return 'all-accounts';
    if (rawPath.includes('buy-btc-enabled-cashapp-accounts') || rawPath.includes('btc-accounts')) return 'btc-accounts';
    if (rawPath.includes('buy-non-btc-cashapp-accounts') || rawPath.includes('non-btc-accounts')) return 'non-btc-accounts';
    if (rawPath.includes('safety-guide') || rawPath.includes('safety')) return 'safety-guide';
    if (rawPath.includes('bulk-orders') || rawPath.includes('bulk')) return 'bulk-orders';
    if (rawPath.includes('faq') || rawPath.includes('help')) return 'faq';
    if (rawPath.includes('contact') || rawPath.includes('support')) return 'contact';
    if (rawPath.includes('sitemap')) return 'sitemap';

    // Direct product slug checks in pathname
    if (rawPath.includes('btc-4k') || rawPath.includes('btc-10k') || rawPath.includes('btc-25k')) return 'btc-accounts';
    if (rawPath.includes('non-btc-4k') || rawPath.includes('non-btc-10k') || rawPath.includes('non-btc-15k')) return 'non-btc-accounts';

    // Check hash routes and direct product anchors
    if (rawHash) {
      if (rawHash === 'blog') return 'blog';
      if (['btc-4k', 'btc-10k', 'btc-25k'].includes(rawHash)) return 'btc-accounts';
      if (['non-btc-4k', 'non-btc-10k', 'non-btc-15k'].includes(rawHash)) return 'non-btc-accounts';
      if (['buy-verified-cashapp-accounts', 'all-accounts', 'accounts', 'catalog'].includes(rawHash)) return 'all-accounts';
      if (['buy-btc-enabled-cashapp-accounts', 'btc-accounts', 'btc-enabled', 'btc'].includes(rawHash)) return 'btc-accounts';
      if (['buy-non-btc-cashapp-accounts', 'non-btc-accounts', 'non-btc'].includes(rawHash)) return 'non-btc-accounts';
      if (['safety-guide', 'safety'].includes(rawHash)) return 'safety-guide';
      if (['bulk-orders', 'bulk'].includes(rawHash)) return 'bulk-orders';
      if (['faq', 'help'].includes(rawHash)) return 'faq';
      if (['contact', 'support'].includes(rawHash)) return 'contact';
      if (['sitemap', 'sitemap.html', 'sitemap_index', 'sitemap_index.html'].includes(rawHash)) return 'sitemap';
      if (['404', 'not-found'].includes(rawHash)) return 'not-found';
    }

    // Root paths return home
    if (rawPath === '/' || rawPath === '' || rawPath === '/index.html') {
      return 'home';
    }

    // Any other unrecognized path returns 404 not-found
    return 'not-found';
  } catch {
    return 'home';
  }
}

/**
 * Update browser URL with pushState and title
 */
export function setBrowserPage(page: PageView) {
  if (typeof window === 'undefined') return;

  const route = PAGE_ROUTES[page] || PAGE_ROUTES.home;
  document.title = route.title;

  try {
    // Keep clean URL pathname if supported, always removing /?/ or unwanted query redirect artifacts
    const newUrl = route.path;
    const hasQueryRedirect = Boolean(window.location.search && (window.location.search.startsWith('?/') || window.location.search.startsWith('?p=/')));
    if (window.location.pathname !== newUrl || hasQueryRedirect) {
      window.history.pushState({ page }, route.title, newUrl);
    }
  } catch {
    // Fallback to hash if sandboxed iframe restricts pushState
    try {
      window.location.hash = page === 'home' ? '' : route.path.replace(/^\//, '');
    } catch {
      // ignore
    }
  }
}

/**
 * Performs a full browser document navigation/reload to the target path.
 * If already on the exact same URL, forces a full page reload so the entire website reloads.
 */
export function navigateWithFullReload(targetPath: string): void {
  if (typeof window === 'undefined') return;
  const normalizedTarget = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
  const currentFull = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (currentFull === normalizedTarget) {
    window.location.reload();
  } else {
    window.location.assign(normalizedTarget);
  }
}

/**
 * Detects if a mouse click event has modifier keys held down (Ctrl, Cmd, Shift, Alt, or middle-click).
 * When true, the default browser action (such as opening in a new tab or window) should NOT be prevented.
 */
export function isModifiedClick(event?: React.MouseEvent | MouseEvent): boolean {
  if (!event) return false;
  return Boolean(
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    (event.button !== undefined && event.button !== 0)
  );
}

/**
 * Returns the canonical clean URL for any product matching Google XML sitemap
 * Format: https://cashappagent.com/product/:id (e.g. /product/btc-4k)
 */
export function getProductUrl(product: string | { id: string; btcEnabled?: boolean; category?: string }): string {
  const id = typeof product === 'string' ? product : product.id;
  return `/product/${id}`;
}

/**
 * Returns the canonical clean relative URL for any blog post
 * Format: /blog/:slug (e.g. /blog/how-to-safely-warm-up-verified-cash-app-account)
 */
export function getBlogPostUrl(slug: string): string {
  return `/blog/${slug}`;
}

/**
 * Returns the full canonical absolute URL for any blog post
 * Format: https://cashappagent.com/blog/:slug
 */
export function getFullBlogPostUrl(slug: string): string {
  return `${SITE_ORIGIN}/blog/${slug}`;
}

