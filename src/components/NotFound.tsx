import { useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Package, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/hooks/useDemo";
import { SITE_NAME } from "@/lib/site-config";

/**
 * 404 component registered via `createRouter({ defaultNotFoundComponent })`.
 *
 * TanStack Start's defaultNotFoundComponent runs at runtime and cannot use the
 * static `head()` contract to emit meta tags. To prevent unmatched URLs from
 * inheriting the root route's `index,follow` directive, this component
 * imperatively patches `document.title` and injects a `<meta name="robots">`
 * noindex tag on mount, restoring/removing on unmount.
 *
 * Reference pattern: inspo-canvas commit 0c7a418.
 */
export function NotFound() {
  const { enterDemoMode } = useDemo();
  const navigate = useNavigate();

  const handleTryDemo = () => {
    enterDemoMode();
    navigate({ to: "/app/dashboard" });
  };

  useEffect(() => {
    if (typeof document === "undefined") return;

    const prevTitle = document.title;
    document.title = `Page not found — ${SITE_NAME}`;

    // Patch existing robots meta if present; otherwise inject one and remember
    // to remove it on cleanup.
    const existing = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    let injected: HTMLMetaElement | null = null;
    let prevContent: string | null = null;

    if (existing) {
      prevContent = existing.getAttribute("content");
      existing.setAttribute("content", "noindex,nofollow");
    } else {
      injected = document.createElement("meta");
      injected.setAttribute("name", "robots");
      injected.setAttribute("content", "noindex,nofollow");
      document.head.appendChild(injected);
    }

    return () => {
      document.title = prevTitle;
      if (existing && prevContent !== null) {
        existing.setAttribute("content", prevContent);
      } else if (existing) {
        existing.removeAttribute("content");
      }
      if (injected && injected.parentNode) {
        injected.parentNode.removeChild(injected);
      }
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="flex w-full max-w-md flex-col items-center">
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Package className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mb-2 text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Error 404
        </p>
        <h1 className="mb-3 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Page not found
        </h1>
        <p className="mb-8 text-base text-muted-foreground">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has been moved.
          Head back to the landing page or jump into the demo to keep exploring.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link to="/" aria-label="Return to Stackwise home page">
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleTryDemo}
            aria-label="Start the Stackwise demo and open the dashboard"
          >
            Try the demo
          </Button>
        </div>
      </div>
    </div>
  );
}
