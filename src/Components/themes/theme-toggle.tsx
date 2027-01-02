"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "../ui/button";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      aria-pressed={isDark}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="h-10 w-10 text-ink-2 hover:text-foreground transition-transform duration-150 active:scale-90"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-[21px] w-[21px] transition-transform duration-300 rotate-0" strokeWidth={1.75} />
        ) : (
          <Moon className="h-[21px] w-[21px] transition-transform duration-300 rotate-0" strokeWidth={1.75} />
        )
      ) : (
        <span className="h-[21px] w-[21px]" />
      )}
    </Button>
  );
}
