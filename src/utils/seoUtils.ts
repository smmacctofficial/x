import { ServiceItem } from '../types';

/**
 * Truncates a meta description cleanly on a word boundary to fit Google SERP snippets (~155 chars).
 */
export function truncateMetaDescription(raw: string, maxLen = 158): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const trimmed = lastSpace > 90 ? sliced.slice(0, lastSpace) : sliced;
  return `${trimmed.replace(/[,;:\-–—]+$/, '').trim()}…`;
}

/**
 * Builds a concise, keyword-first title tag for a service page.
 */
export function buildServiceSeoTitle(service: ServiceItem): string {
  const brand = 'BuyMailAccounts.com';
  const base = service.title.trim();
  const withBenefit = `${base} | Verified & Fast Delivery | ${brand}`;
  if (withBenefit.length <= 72) return withBenefit;
  return `${base} | ${brand}`;
}

/**
 * Deduplicates and merges primary, secondary, meta keywords, and service-specific variations.
 */
export function mergeServiceKeywords(service: ServiceItem): string[] {
  const candidates = [
    service.primaryKeyword,
    ...(service.secondaryKeywords || []),
    ...(service.metaKeywords || []),
    service.title.toLowerCase(),
    `${service.title.toLowerCase()} ${service.categoryName.toLowerCase()}`,
    `verified ${service.category} accounts`,
  ].filter((k): k is string => Boolean(k && k.trim()));

  const seen = new Set<string>();
  const result: string[] = [];
  for (const kw of candidates) {
    const normalized = kw.trim();
    const key = normalized.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(normalized);
    }
  }
  return result;
}
