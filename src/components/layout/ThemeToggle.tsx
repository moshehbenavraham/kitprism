import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme, type ThemeName } from "@/hooks/useTheme";

const NEXT: Record<ThemeName, ThemeName> = {
  light: "dark",
  dark: "system",
  system: "light",
};

const LABEL: Record<ThemeName, string> = {
  light: "Light mode",
  dark: "Dark mode",
  system: "System theme",
};

const ICON: Record<ThemeName, typeof Sun> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
};

interface ThemeToggleProps {
  /** Render style. "icon" → square icon button. "inline" → unstyled icon wrapper for custom nav rows. */
  variant?: "icon" | "inline";
  className?: string;
}

/**
 * Three-state theme toggle cycling light → dark → system → light.
 *
 * Renders a stable placeholder until the hook has read localStorage so that the
 * SSR/CSR markup matches on first paint (avoids hydration mismatch warnings).
 */
export function ThemeToggle({ variant = "icon", className = "" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Pre-mount: render a neutral placeholder so layout doesn't shift.
  const displayTheme = mounted ? theme : "system";
  const Icon = ICON[displayTheme];
  const label = `Switch theme (current: ${LABEL[displayTheme]})`;

  const handleClick = () => setTheme(NEXT[displayTheme]);

  if (variant === "inline") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={LABEL[displayTheme]}
        className={
          "inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground/80 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 " +
          className
        }
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleClick}
      aria-label={label}
      title={LABEL[displayTheme]}
      className={className}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
    </Button>
  );
}
