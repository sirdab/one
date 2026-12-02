import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LookbookShell } from "../components/shell";
import {
  STYLE_INIT_SCRIPT,
  STYLE_STORAGE_KEY,
  applyStyle,
  parseStyle,
} from "../style";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/lookbook",
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.ComponentProps<"a"> & { href: string }): React.JSX.Element => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const root: HTMLElement = document.documentElement;

afterEach((): void => {
  applyStyle("one", false);
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("lookbook style switch", () => {
  it("treats anything but sirdab as the default One style", () => {
    expect(parseStyle("sirdab")).toBe("sirdab");
    for (const value of ["one", "", "Sirdab", "uqail", null, undefined]) {
      expect(parseStyle(value)).toBe("one");
    }
  });

  it("sets data-style on the root and remembers the choice", () => {
    render(<LookbookShell locale="en">Specimen</LookbookShell>);
    const group: HTMLElement = screen.getByRole("radiogroup", {
      name: "Style",
    });
    expect(root.dataset.style).toBeUndefined();
    expect(
      group.querySelector('[aria-checked="true"]')?.getAttribute("value"),
    ).toBe("one");

    fireEvent.click(screen.getByRole("radio", { name: "Sirdab" }));
    expect(root.dataset.style).toBe("sirdab");
    expect(localStorage.getItem(STYLE_STORAGE_KEY)).toBe("sirdab");
    expect(
      group.querySelector('[aria-checked="true"]')?.getAttribute("value"),
    ).toBe("sirdab");

    fireEvent.click(screen.getByRole("radio", { name: "One" }));
    expect(root.dataset.style).toBeUndefined();
    expect(localStorage.getItem(STYLE_STORAGE_KEY)).toBe("one");
  });

  it("restores a stored style on entry and leaves the host on One on exit", () => {
    localStorage.setItem(STYLE_STORAGE_KEY, "sirdab");
    const { unmount } = render(
      <LookbookShell locale="en">Specimen</LookbookShell>,
    );
    expect(root.dataset.style).toBe("sirdab");
    unmount();
    expect(root.dataset.style).toBeUndefined();
    expect(localStorage.getItem(STYLE_STORAGE_KEY)).toBe("sirdab");
  });

  it("lets a link ask for a style, ahead of the stored one", () => {
    localStorage.setItem(STYLE_STORAGE_KEY, "one");
    window.history.replaceState(null, "", "/lookbook/en/buttons/?style=sirdab");
    render(<LookbookShell locale="en">Specimen</LookbookShell>);
    expect(root.dataset.style).toBe("sirdab");
  });

  it("paints a stored Sirdab choice before hydration, on lookbook routes only", () => {
    const run = (path: string, stored: string | null): string | undefined => {
      applyStyle("one", false);
      localStorage.clear();
      if (stored) localStorage.setItem(STYLE_STORAGE_KEY, stored);
      window.history.replaceState(null, "", path);
      new Function(STYLE_INIT_SCRIPT)();
      return root.dataset.style;
    };
    expect(run("/lookbook/en/buttons/", "sirdab")).toBe("sirdab");
    expect(run("/lookbook/", "sirdab")).toBe("sirdab");
    expect(run("/one/lookbook/tabs/", "sirdab")).toBe("sirdab");
    expect(run("/lookbook/en/buttons/", "one")).toBeUndefined();
    expect(run("/lookbook/en/buttons/", null)).toBeUndefined();
    expect(run("/", "sirdab")).toBeUndefined();
    expect(run("/docs/", "sirdab")).toBeUndefined();
    expect(run("/lookbook/?style=sirdab", null)).toBe("sirdab");
  });
});
