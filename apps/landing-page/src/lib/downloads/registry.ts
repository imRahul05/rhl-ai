import { SHORTLIST } from '@/content/shortlist';
import { VELA } from '@/content/vela';

export interface DownloadProductConfig {
  slug: string;
  name: string;
  repo: string;
  assetName: string;
  downloadUrl: string;
  productPath: string;
}

/**
 * Single source of truth for all downloadable products tracked by
 * `/api/download/[slug]`, `/api/stats`, and `/stats`.
 *
 * To track a new product, add one entry here and point its download button
 * to `<TrackedDownloadLink slug="your-slug" />` (or `/api/download/your-slug`).
 */
export const DOWNLOAD_PRODUCTS: Readonly<Record<string, DownloadProductConfig>> = {
  vela: {
    slug: 'vela',
    name: VELA.name,
    repo: 'imRahul05/vela',
    assetName: 'Vela.dmg',
    downloadUrl: VELA.download,
    productPath: '/products/vela',
  },
  shortlist: {
    slug: 'shortlist',
    name: SHORTLIST.name,
    repo: 'imRahul05/shortliistt',
    assetName: 'shortlist-extension.zip',
    downloadUrl: SHORTLIST.download,
    productPath: '/products/shortlist',
  },
};

export type DownloadProductSlug = keyof typeof DOWNLOAD_PRODUCTS;

export function getDownloadProduct(slug: string): DownloadProductConfig | null {
  const normalized = slug.trim().toLowerCase();
  return DOWNLOAD_PRODUCTS[normalized] ?? null;
}

export function listDownloadProducts(): DownloadProductConfig[] {
  return Object.values(DOWNLOAD_PRODUCTS);
}

export function getTrackedDownloadPath(slug: string, ref?: string | null): string {
  const cleanRef = ref ? sanitizeSourceLabel(ref) : null;
  if (cleanRef && cleanRef !== 'direct') {
    return `/api/download/${slug}?ref=${encodeURIComponent(cleanRef)}`;
  }
  return `/api/download/${slug}`;
}

export function sanitizeSourceLabel(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
  return cleaned || 'direct';
}
