import { Outlet, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { DemoProvider } from "@/contexts/DemoContext";
import { RoleProvider } from "@/contexts/RoleContext";
import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import {
  SITE_NAME,
  SITE_TAGLINE,
  SITE_DESCRIPTION,
  SOCIAL_CARD_PATH,
  TWITTER_HANDLE,
  absoluteUrl,
} from "@/lib/site-config";
import { buildOrganizationJsonLd, buildWebSiteJsonLd } from "@/lib/seo";

import appCss from "../styles.css?url";

const fullTitle = `${SITE_NAME} — ${SITE_TAGLINE}`;
const socialCardUrl = absoluteUrl(SOCIAL_CARD_PATH);

/**
 * Inline anti-FOUC bootstrap. Runs before paint to apply the persisted theme
 * (or honor prefers-color-scheme when no preference is stored) so the initial
 * frame matches what `useTheme` will resolve to after hydration. Mirrors the
 * logic in `src/hooks/useTheme.ts` — keep the two in sync.
 */
const themeBootstrap = `(function(){try{var s=localStorage.getItem('stackwise-theme');var r=(s==='light'||s==='dark')?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var d=document.documentElement;if(r==='dark'){d.classList.add('dark');}else{d.classList.remove('dark');}d.style.colorScheme=r;}catch(e){}})();`;

// Site-wide root meta. Per-route head() definitions add page-specific
// title/description/og:url/canonical via `buildHead()` in `src/lib/seo.ts`.
// Twitter card defaults live here; the handle is omitted entirely when
// `TWITTER_HANDLE` is null so we never advertise a fictional account.
const rootMeta: Array<Record<string, string>> = [
  { charSet: "utf-8" },
  { name: "viewport", content: "width=device-width, initial-scale=1" },
  { name: "theme-color", content: "#0f766e" },
  { name: "color-scheme", content: "light dark" },
  { name: "format-detection", content: "telephone=no" },
  { title: fullTitle },
  { name: "description", content: SITE_DESCRIPTION },
  { name: "author", content: SITE_NAME },
  { name: "application-name", content: SITE_NAME },
  { name: "apple-mobile-web-app-title", content: SITE_NAME },
  { property: "og:site_name", content: SITE_NAME },
  { property: "og:locale", content: "en_US" },
  { property: "og:type", content: "website" },
  { property: "og:title", content: fullTitle },
  { property: "og:description", content: SITE_DESCRIPTION },
  { property: "og:image", content: socialCardUrl },
  { property: "og:image:alt", content: `${SITE_NAME} ${SITE_TAGLINE}` },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: fullTitle },
  { name: "twitter:description", content: SITE_DESCRIPTION },
  { name: "twitter:image", content: socialCardUrl },
  { name: "twitter:image:alt", content: `${SITE_NAME} ${SITE_TAGLINE}` },
];

if (TWITTER_HANDLE) {
  rootMeta.push({ name: "twitter:site", content: TWITTER_HANDLE });
  rootMeta.push({ name: "twitter:creator", content: TWITTER_HANDLE });
}

export const Route = createRootRoute({
  head: () => ({
    meta: rootMeta,
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "mask-icon", href: "/favicon.svg", color: "#0f766e" },
      { rel: "apple-touch-icon", href: "/favicon.svg" },
      {
        rel: "preload",
        href: "/fonts/Geist-Variable.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
    ],
    scripts: [
      // Organization + WebSite JSON-LD so search engines associate the brand
      // and recognize the canonical site origin. SoftwareApplication schema
      // ships separately on the landing route (the page that represents it).
      {
        type: "application/ld+json",
        children: buildOrganizationJsonLd(),
      },
      {
        type: "application/ld+json",
        children: buildWebSiteJsonLd(),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Apply persisted/system theme before paint so React hydration matches. */}
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: themeBootstrap }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <DemoProvider>
      <RoleProvider>
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
        <Toaster position="bottom-right" richColors />
      </RoleProvider>
    </DemoProvider>
  );
}
