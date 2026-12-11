/**
 * Instant Link Prefetcher:
 * Prefetches same-origin internal pages on hover, focus, or touchstart
 * so full-page link clicks open virtually instantaneously.
 */

const prefetchedUrls = new Set<string>();
const EXCLUDED_PATHS = ['/robots.txt', '/sitemap.xml', '/sitemap_index.xml'];

function canPrefetchHref(href: string): string | null {
  if (!href) return null;
  if (
    href.startsWith('#') ||
    href.startsWith('mailto:') ||
    href.startsWith('tel:') ||
    href.startsWith('javascript:')
  ) {
    return null;
  }

  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    if (EXCLUDED_PATHS.includes(url.pathname.toLowerCase())) return null;
    if (url.pathname === window.location.pathname && url.search === window.location.search) {
      return null;
    }
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

export function prefetchRoute(path: string): void {
  if (typeof document === 'undefined' || !path) return;
  if (prefetchedUrls.has(path)) return;
  prefetchedUrls.add(path);

  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'document';
  link.href = path;
  document.head.appendChild(link);
}

export function initInstantPrefetch(warmLazyChunks?: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const handleIntent = (e: Event) => {
    const target = e.target;
    if (!(target instanceof Element)) return;
    const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;
    if (anchor.target && anchor.target !== '_self') return;

    const cleanHref = canPrefetchHref(anchor.getAttribute('href') || '');
    if (cleanHref) {
      prefetchRoute(cleanHref);
    }
  };

  document.addEventListener('pointerenter', handleIntent, { capture: true, passive: true });
  document.addEventListener('focusin', handleIntent, { passive: true });
  document.addEventListener('touchstart', handleIntent, { passive: true });

  // Warm key modal/page JS chunks during browser idle time so Buy Now / Cart open in 0ms
  let idleHandle: number | null = null;
  let timerHandle: ReturnType<typeof setTimeout> | null = null;

  type IdleWindow = Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  const win = window as IdleWindow;

  if (warmLazyChunks) {
    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(() => warmLazyChunks(), { timeout: 1200 });
    } else {
      timerHandle = globalThis.setTimeout(() => warmLazyChunks(), 600);
    }
  }

  return () => {
    document.removeEventListener('pointerenter', handleIntent, { capture: true });
    document.removeEventListener('focusin', handleIntent);
    document.removeEventListener('touchstart', handleIntent);
    if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(idleHandle);
    }
    if (timerHandle !== null) {
      globalThis.clearTimeout(timerHandle);
    }
  };
}
