"use client";

import { useSyncExternalStore } from "react";
import { darkPreference as media, themeChangeEvent as eventName, themeStorageKey as key } from "@/lib/site-theme";

function readTheme() {
  const theme = document.documentElement.dataset.theme;
  return theme === "dark" || theme === "light" ? theme : matchMedia(media).matches ? "dark" : "light";
}

function subscribe(notify: () => void) {
  const preference = matchMedia(media);
  function sync(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    if (event.newValue === "dark" || event.newValue === "light") document.documentElement.dataset.theme = event.newValue;
    else delete document.documentElement.dataset.theme;
    notify();
  }
  preference.addEventListener("change", notify);
  window.addEventListener("storage", sync);
  window.addEventListener(eventName, notify);
  return () => {
    preference.removeEventListener("change", notify);
    window.removeEventListener("storage", sync);
    window.removeEventListener(eventName, notify);
  };
}

export function ThemeToggle() {
  const current = useSyncExternalStore(subscribe, readTheme, () => null);
  const next = current === "dark" ? "light" : "dark";
  const label = current ? `Switch to ${next} theme` : "Toggle light or dark theme";
  return (
    <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={() => {
      const theme = readTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem(key, theme); } catch { /* Applied for this visit. */ }
      window.dispatchEvent(new Event(eventName));
    }}>
      <span aria-hidden="true">{current === "dark" ? "☀" : "◐"}</span> {current ? `${next === "light" ? "Light" : "Dark"} mode` : "Theme"}
    </button>
  );
}