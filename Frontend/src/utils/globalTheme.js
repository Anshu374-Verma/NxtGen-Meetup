// One global Tailwind theme for every route (Tailwind v4 .dark variant).
export const THEME_KEY = "ng-theme";

export function getSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export function applyGlobalTheme(theme) {
  const next = theme === "dark" ? "dark" : "light";
  if (typeof document === "undefined") return next;

  document.documentElement.classList.toggle("dark", next === "dark");
  document.documentElement.dataset.ngTheme = next;
  document.documentElement.style.colorScheme = next;
  return next;
}

export function saveGlobalTheme(theme) {
  const next = applyGlobalTheme(theme);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Private browsing may block storage; theme still works for this tab.
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ng-theme-change"));
  }
  return next;
}

let initialized = false;

export function initGlobalTheme() {
  applyGlobalTheme(getSavedTheme());
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  window.addEventListener("ng-theme-change", () => {
    applyGlobalTheme(getSavedTheme());
  });

  window.addEventListener("storage", (event) => {
    if (event.key === THEME_KEY || event.key === null) {
      applyGlobalTheme(getSavedTheme());
    }
  });

  window.addEventListener("pageshow", () => {
    applyGlobalTheme(getSavedTheme());
  });
}
