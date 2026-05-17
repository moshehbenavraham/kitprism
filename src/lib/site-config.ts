/**
 * Site-wide configuration for SEO, social cards, and structured data.
 *
 * Keep this in sync with the absolute URLs hardcoded in `public/robots.txt`
 * and `public/sitemap.xml` (those files cannot import this module).
 */

export const SITE_URL = "https://stackwise.app";

export const SITE_NAME = "Stackwise";

export const SITE_TAGLINE = "Inventory Command Center";

export const SITE_DESCRIPTION =
  "Real-time inventory management for businesses of any size. Track stock, manage suppliers, automate reorders, and keep your team aligned from one powerful command center.";

export const SOCIAL_CARD_PATH = "/social-card.svg";

/**
 * Twitter / X handle for `twitter:site` and `twitter:creator` meta tags.
 *
 * Set to `null` until a real account exists — emitting a fictional `@stackwiseapp`
 * pollutes social cards (the card validator follows the handle), and Google's
 * structured-data tools surface broken `sameAs` references. When you create a
 * real account, switch this to the canonical `@handle` (including the `@`).
 */
export const TWITTER_HANDLE: string | null = null;

/** Build an absolute URL on the canonical site origin. */
export const absoluteUrl = (path = "/"): string => {
  const trimmed = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${trimmed}`;
};
