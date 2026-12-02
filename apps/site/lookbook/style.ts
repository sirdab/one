export type LookbookStyle = "one" | "sirdab";

export const STYLE_STORAGE_KEY = "one-style";

const listeners = new Set<() => void>();

export function parseStyle(value: string | null | undefined): LookbookStyle {
  return value === "sirdab" ? "sirdab" : "one";
}

export function readStyle(): LookbookStyle {
  return parseStyle(document.documentElement.dataset.style);
}

export function storedStyle(): LookbookStyle {
  try {
    const requested: string | null = new URLSearchParams(
      window.location.search,
    ).get("style");
    return parseStyle(requested ?? localStorage.getItem(STYLE_STORAGE_KEY));
  } catch {
    return "one";
  }
}

export function applyStyle(next: LookbookStyle, persist: boolean = true): void {
  const root: HTMLElement = document.documentElement;
  if (next === "sirdab") root.dataset.style = "sirdab";
  else delete root.dataset.style;
  if (persist) {
    try {
      localStorage.setItem(STYLE_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the choice then lasts the visit.
    }
  }
  for (const listener of listeners) listener();
}

export function subscribeStyle(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}

/**
 * Runs before hydration so a stored Sirdab choice paints on the first frame.
 * Only the lookbook wears a style; the rest of the site stays on One.
 */
export const STYLE_INIT_SCRIPT = `try{if(/\\/lookbook(\\/|$)/.test(location.pathname)){const s=new URLSearchParams(location.search).get("style")||localStorage.getItem("${STYLE_STORAGE_KEY}");if(s==="sirdab")document.documentElement.dataset.style="sirdab"}}catch{}`;
