/**
 * Centralized per-route SEO head() builder for TanStack Start.
 *
 * Route files call `buildHead({...})` inside their `head: () => (...)` callback.
 * The returned `{ meta, links, scripts }` shape can be spread into TanStack
 * Router's head-injection contract, which permits loose `Record<string,string>`
 * entries — we use that rather than the strict typed shape to avoid friction
 * with `name`/`property`/`rel` overlapping keys.
 *
 * Conventions:
 *   - Title format: "{pageTitle} — {SITE_NAME}" (em dash). Pass just `title`;
 *     this helper appends the site name unless `title === SITE_NAME` (landing).
 *   - All `og:image` / `twitter:image` URLs are absolute (required by Slack,
 *     Discord, LinkedIn previews).
 *   - `noindex: true` emits `robots: noindex,nofollow` and explicitly OMITS
 *     `canonical` (a noindex page should not advertise itself as canonical).
 *   - `twitter:site` / `twitter:creator` are only emitted when TWITTER_HANDLE
 *     is non-null — otherwise the tags are skipped entirely.
 */

import {
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
  SITE_DESCRIPTION,
  SOCIAL_CARD_PATH,
  TWITTER_HANDLE,
  absoluteUrl,
} from "./site-config";

// Loose entry types — TanStack Router's strict MetaDescriptor union over-narrows
// for cross-prop tags (e.g. `property` + `content`), so we use Records here and
// let runtime serialization handle attribute mapping.
type MetaEntry = Record<string, string>;
type LinkEntry = Record<string, string>;
type ScriptEntry = { type?: string; children?: string; src?: string };

export interface BuildHeadOptions {
  /** Page title without the site-name suffix. Pass `SITE_NAME` for landing. */
  title: string;
  /** Page description; falls back to SITE_DESCRIPTION. */
  description?: string;
  /** Path on the canonical origin, e.g. "/", "/app/dashboard". Default "/". */
  path?: string;
  /** When true: emit robots noindex,nofollow and skip canonical. */
  noindex?: boolean;
  /** Absolute or site-relative image URL. Defaults to SOCIAL_CARD_PATH. */
  image?: string;
  /** OG type override; default "website". */
  ogType?: string;
}

export interface BuildHeadResult {
  meta: MetaEntry[];
  links: LinkEntry[];
  scripts?: ScriptEntry[];
}

function resolveImageUrl(image: string | undefined): string {
  if (!image) return absoluteUrl(SOCIAL_CARD_PATH);
  if (image.startsWith("http://") || image.startsWith("https://")) return image;
  return absoluteUrl(image);
}

export function buildHead(opts: BuildHeadOptions): BuildHeadResult {
  const description = opts.description ?? SITE_DESCRIPTION;
  const path = opts.path ?? "/";
  const url = absoluteUrl(path);
  const imageUrl = resolveImageUrl(opts.image);
  const ogType = opts.ogType ?? "website";

  // Title: landing uses "{SITE_NAME} — {SITE_TAGLINE}"; other routes use
  // "{title} — {SITE_NAME}". Skip the suffix if the caller already included it.
  const isLanding = opts.title === SITE_NAME;
  const fullTitle = isLanding
    ? `${SITE_NAME} — ${SITE_TAGLINE}`
    : opts.title.includes(SITE_NAME)
      ? opts.title
      : `${opts.title} — ${SITE_NAME}`;

  const meta: MetaEntry[] = [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: ogType },
    { property: "og:url", content: url },
    { property: "og:image", content: imageUrl },
    { property: "og:image:alt", content: `${SITE_NAME} ${SITE_TAGLINE}` },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: imageUrl },
    { name: "twitter:image:alt", content: `${SITE_NAME} ${SITE_TAGLINE}` },
  ];

  if (TWITTER_HANDLE) {
    meta.push({ name: "twitter:site", content: TWITTER_HANDLE });
    meta.push({ name: "twitter:creator", content: TWITTER_HANDLE });
  }

  if (opts.noindex) {
    meta.push({ name: "robots", content: "noindex,nofollow" });
    meta.push({ name: "googlebot", content: "noindex,nofollow" });
  }

  const links: LinkEntry[] = [];
  // Only advertise a canonical URL for indexed pages.
  if (!opts.noindex) {
    links.push({ rel: "canonical", href: url });
  }

  return { meta, links };
}

/**
 * Organization JSON-LD — emitted once at the root so search engines can
 * associate the brand. `sameAs` is intentionally empty until real social
 * profiles exist (per the architecture-blog hygiene pattern).
 */
export function buildOrganizationJsonLd(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl(SOCIAL_CARD_PATH),
    description: SITE_DESCRIPTION,
  });
}

/**
 * WebSite JSON-LD — emitted at the root. Adds the publisher reference and a
 * potential search action for the landing-page command palette (the demo has
 * `/app/catalog?q=...` semantics, but we keep that internal).
 */
export function buildWebSiteJsonLd(): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  });
}

/**
 * SoftwareApplication JSON-LD for the landing page. Distinct from the
 * site-wide Organization/WebSite schema so we can describe the product
 * (category, features, offer) at the page that actually represents it.
 */
export function buildSoftwareApplicationJsonLd(opts?: { featureList?: string[] }): string {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "InventoryManagement",
    operatingSystem: "Web",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    image: absoluteUrl(SOCIAL_CARD_PATH),
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    featureList: opts?.featureList ?? [
      "Real-time inventory tracking across locations",
      "Smart reorder alerts and AI-powered forecasting",
      "Supplier management with performance scoring",
      "Barcode scanning and quick-entry mode",
      "Analytics, trend charts, and exportable reports",
      "Team roles, permissions, and approval workflows",
    ],
  });
}
