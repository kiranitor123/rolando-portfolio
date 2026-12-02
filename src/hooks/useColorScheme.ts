import { useEffect, useState } from "react";

export type ColorSchemePreference = "light" | "dark" | "system";
export type ResolvedScheme = "light" | "dark";

function readMetaScheme(): ColorSchemePreference {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.getAttribute("content");
  if (content === "light" || content === "dark") {
    return content;
  }
  return "system";
}

function resolveScheme(pref: ColorSchemePreference): ResolvedScheme {
  if (pref === "light" || pref === "dark") {
    return pref;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useColorScheme() {
  const [preference, setPreference] = useState<ColorSchemePreference>(() => readMetaScheme());
  const [resolved, setResolved] = useState<ResolvedScheme>(() => resolveScheme(readMetaScheme()));

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const sync = () => {
      const current = readMetaScheme();
      setPreference(current);
      setResolved(resolveScheme(current));
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== "color-scheme") return;
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (!meta) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        meta.content = event.newValue;
      } else {
        meta.content = "light dark";
      }
      sync();
    };

    media.addEventListener("change", sync);
    window.addEventListener("storage", handleStorage);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggleScheme = () => {
    const systemIsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const systemResolved: ResolvedScheme = systemIsDark ? "dark" : "light";
    const target: ResolvedScheme = resolved === "dark" ? "light" : "dark";
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

    try {
      if (target === systemResolved) {
        localStorage.removeItem("color-scheme");
        if (meta) meta.content = "light dark";
        setPreference("system");
      } else {
        localStorage.setItem("color-scheme", target);
        if (meta) meta.content = target;
        setPreference(target);
      }
    } catch {
      if (meta) meta.content = target;
      setPreference(target);
    }
    setResolved(target);
  };

  return { preference, resolved, toggleScheme };
}
