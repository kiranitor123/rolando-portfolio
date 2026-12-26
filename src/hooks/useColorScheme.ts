import { useEffect, useState } from "react";

export type ResolvedScheme = "light" | "dark";

const STORAGE_KEY = "color-scheme";

function getInitialScheme(): ResolvedScheme {
  if (typeof window === "undefined") return "dark";
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
  } catch {
    // Ignore restricted storage
  }
  return "dark";
}

function applySchemeToDocument(scheme: ResolvedScheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", scheme === "dark");
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = scheme;
  }
}

export function useColorScheme() {
  const [resolved, setResolved] = useState<ResolvedScheme>(() => getInitialScheme());

  useEffect(() => {
    applySchemeToDocument(resolved);
  }, [resolved]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        setResolved(event.newValue);
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setScheme = (next: ResolvedScheme) => {
    setResolved(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Non-fatal
    }
  };

  const toggleScheme = () => {
    setScheme(resolved === "dark" ? "light" : "dark");
  };

  return { resolved, setScheme, toggleScheme };
}
