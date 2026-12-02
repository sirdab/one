import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { contrastRatio } from "../contrast";

const read = (name: string): string =>
  readFileSync(join(__dirname, "..", name), "utf8");

type Declaration = { name: string; value: string; selectors: string[] };

const stripComments = (css: string): string =>
  css.replace(/\/\*[\s\S]*?\*\//g, "");

const withoutSupports = (css: string): string =>
  css.replace(/@supports[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");

const declarations = (css: string): Declaration[] => {
  const out: Declaration[] = [];
  for (const block of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const selectors = (block[1] ?? "")
      .split(/,(?![^(]*\))/)
      .map((part) => part.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    for (const decl of (block[2] ?? "").matchAll(
      /(--[\w-]+)\s*:\s*([^;]+);/g,
    )) {
      out.push({
        name: decl[1] ?? "",
        value: (decl[2] ?? "").replace(/\s+/g, " ").trim(),
        selectors,
      });
    }
  }
  return out;
};

const ROOT = ':root[data-style="sirdab"]';
const ROOT_DARK = ':root[data-style="sirdab"].dark';
const LIGHT_ISLAND = '[data-style="sirdab"] .light';
const DARK_ISLAND = '[data-style="sirdab"] .dark';

const sirdab: Declaration[] = declarations(stripComments(read("sirdab.css")));
const foundation: Declaration[] = [
  ...declarations(withoutSupports(stripComments(read("shadcn-bridge.css")))),
  ...declarations(withoutSupports(stripComments(read("foundation.css")))),
];

const isScript = (d: Declaration): boolean =>
  d.selectors.some((selector) => selector.includes('[lang="ar"]'));
const isComponent = (d: Declaration): boolean =>
  d.selectors.some((selector) => selector.includes("[data-slot="));
const theme: Declaration[] = sirdab.filter(
  (d) => !isScript(d) && !isComponent(d),
);

const valueOf = (name: string, selector: string = ROOT): string => {
  const found = sirdab.filter(
    (d) => d.name === name && d.selectors.includes(selector),
  );
  expect(found, `${name} on ${selector}`).toHaveLength(1);
  return found[0]?.value ?? "";
};

describe("the Sirdab style is a layer over the same foundation", () => {
  it("only applies under data-style=sirdab", () => {
    for (const d of sirdab) {
      for (const selector of d.selectors) {
        expect(
          selector.startsWith(ROOT) ||
            selector.startsWith('[data-style="sirdab"] '),
          selector,
        ).toBe(true);
      }
    }
  });

  it("re-points foundation tokens and adds only the brand accents", () => {
    const known = new Set(foundation.map((d) => d.name));
    const added = [...new Set(sirdab.map((d) => d.name))].filter(
      (name) => !known.has(name),
    );
    expect(added.sort()).toEqual([
      "--gradient-brand",
      "--gradient-signal",
      "--signal",
      "--signal-foreground",
    ]);
  });

  it("outranks foundation's own selectors whatever the import order", () => {
    for (const d of theme) {
      for (const selector of d.selectors) {
        expect(
          selector.startsWith(ROOT) ||
            /^\[data-style="sirdab"\] \.(?:light|dark)$/.test(selector),
          selector,
        ).toBe(true);
      }
    }
  });
});

describe("Sirdab tokens resolve in every theme scope", () => {
  const names = [...new Set(theme.map((d) => d.name))];
  const scopes = (name: string): Set<string> =>
    new Set(theme.filter((d) => d.name === name).flatMap((d) => d.selectors));
  const foundationScopes = (name: string): Set<string> =>
    new Set(
      foundation.filter((d) => d.name === name).flatMap((d) => d.selectors),
    );

  it("declares a value on the root for every token it touches", () => {
    expect(names.filter((name) => !scopes(name).has(ROOT))).toEqual(
      names.filter((name) => {
        const own = scopes(name);
        return !own.has(ROOT) && own.has(ROOT_DARK);
      }),
    );
  });

  it("follows foundation onto .light islands", () => {
    const missing = names.filter(
      (name) =>
        foundationScopes(name).has(".light") &&
        scopes(name).has(ROOT) &&
        !scopes(name).has(LIGHT_ISLAND),
    );
    expect(missing).toEqual([]);
  });

  it("follows foundation onto .dark scopes, on the root and on islands", () => {
    const dark = names.filter((name) => foundationScopes(name).has(".dark"));
    expect(dark.length).toBeGreaterThan(20);
    const missingIsland = dark.filter((name) => !scopes(name).has(DARK_ISLAND));
    expect(missingIsland).toEqual([]);

    const shared = (name: string): boolean =>
      theme.some(
        (d) =>
          d.name === name &&
          d.selectors.includes(ROOT) &&
          d.selectors.includes(DARK_ISLAND),
      );
    const missingRoot = dark.filter(
      (name) => !scopes(name).has(ROOT_DARK) && !shared(name),
    );
    expect(missingRoot).toEqual([]);
  });

  it("keeps the ramp complete, so the gray mirror still lands on brand steps", () => {
    const steps = (list: Declaration[]): string[] =>
      [
        ...new Set(
          list.filter((d) => /^--ramp-\d+$/.test(d.name)).map((d) => d.name),
        ),
      ].sort();
    expect(steps(sirdab)).toEqual(steps(foundation));
  });
});

describe("Sirdab brand values", () => {
  it("carries the brandbook's four colours verbatim", () => {
    expect(valueOf("--brand-600", ROOT)).toBe("#2260f8");
    expect(valueOf("--ink", ROOT)).toBe("#111113");
    expect(valueOf("--background", ROOT)).toBe("#ffffff");
    expect(valueOf("--ramp-62")).toBe("#f0f0f0");
    expect(valueOf("--signal")).toBe("#fd6944");
    expect(valueOf("--background", ROOT_DARK)).toBe("#111113");
  });

  it("paints the action in Sirdab Blue and keeps the tooltip ink", () => {
    expect(valueOf("--primary")).toBe("var(--brand-600)");
    expect(valueOf("--primary-foreground")).toBe("#ffffff");
    const tooltip = sirdab.filter((d) =>
      d.selectors.includes(
        '[data-style="sirdab"] [data-slot="tooltip-content"]',
      ),
    );
    expect(Object.fromEntries(tooltip.map((d) => [d.name, d.value]))).toEqual({
      "--primary": "var(--foreground)",
      "--primary-foreground": "var(--background)",
    });
  });

  it("squares every corner on the scale and leaves the pill alone", () => {
    const scale = [
      ...new Set(
        foundation
          .filter(
            (d) =>
              /^--radius-/.test(d.name) &&
              !["--radius-none", "--radius-full"].includes(d.name),
          )
          .map((d) => d.name),
      ),
    ];
    expect(scale.length).toBeGreaterThan(8);
    for (const name of [...scale, "--popover-radius", "--kbd-radius"]) {
      expect(valueOf(name), name).toBe("0px");
    }
    expect(theme.some((d) => d.name === "--radius-full")).toBe(false);
  });

  it("paints no elevation: every shadow is a one pixel ring", () => {
    const composed = foundation
      .filter(
        (d) =>
          /^--shadow-(?!l\d|a\d|none)/.test(d.name) &&
          d.selectors.includes(".dark") &&
          d.selectors.includes(".light"),
      )
      .map((d) => d.name);
    expect(composed.length).toBeGreaterThan(5);
    for (const name of composed) {
      expect(valueOf(name), name).toMatch(
        /^0 0 0 1px var\(--gray-alpha-\d+\)$/,
      );
    }
    expect(valueOf("--popover-blur")).toBe("0px");
    expect(valueOf("--scrim-blur")).toBe("0px");
    expect(valueOf("--header-blur")).toBe("0px");
  });

  it("names only the weights Almarai ships in its Arabic block", () => {
    const arabic = sirdab.filter(
      (d) =>
        isScript(d) &&
        /-weight$/.test(d.name) &&
        !d.selectors.some((selector) => selector.includes(".latin")),
    );
    expect(arabic.length).toBe(12);
    for (const d of arabic) {
      expect(["300", "400", "700", "800"], d.name).toContain(d.value);
    }
  });

  it("resets a Latin island to the Sirdab root weights", () => {
    const rootWeights = new Map<string, string>(
      foundation
        .filter((d) => /-weight$/.test(d.name) && d.selectors.includes(":root"))
        .map((d) => [d.name, d.value]),
    );
    for (const d of sirdab.filter(
      (d) => /-weight$/.test(d.name) && d.selectors.includes(ROOT),
    ))
      rootWeights.set(d.name, d.value);
    const island = sirdab.filter(
      (d) =>
        /-weight$/.test(d.name) &&
        d.selectors.some((selector) => selector.includes(".latin")),
    );
    expect(island.length).toBe(12);
    for (const d of island) {
      expect(`${d.name}=${d.value}`).toBe(
        `${d.name}=${rootWeights.get(d.name)}`,
      );
    }
  });
});

describe("Sirdab contrast meets WCAG 2.2 AA, as the brandbook requires", () => {
  const ramp = (step: number): string => valueOf(`--ramp-${step}`);
  const blue = (step: number): string => valueOf(`--brand-${step}`, ROOT);
  const white = "#ffffff";
  const black = "#111113";
  const lightGrey = "#f0f0f0";

  it("matches the pairs the brandbook measures", () => {
    expect(contrastRatio(white, blue(600))).toBeCloseTo(5.1, 1);
    expect(contrastRatio(black, white)).toBeCloseTo(18.9, 1);
    expect(contrastRatio(black, lightGrey)).toBeCloseTo(16.6, 1);
    expect(contrastRatio(blue(600), lightGrey)).toBeCloseTo(4.5, 1);
    expect(contrastRatio(white, valueOf("--signal"))).toBeLessThan(3);
    expect(valueOf("--signal-foreground")).toBe(black);
    expect(contrastRatio(black, valueOf("--signal"))).toBeGreaterThan(4.5);
  });

  it("keeps button labels readable through hover and press", () => {
    for (const step of [600, 700, 800]) {
      expect(contrastRatio(white, blue(step)), `${step}`).toBeGreaterThan(4.5);
    }
  });

  it("clears 4.5:1 for the text tiers in light and dark", () => {
    expect(valueOf("--secondary")).toBe("var(--gray-650)");
    expect(valueOf("--subtle")).toBe("var(--gray-600)");
    expect(contrastRatio(ramp(650), white)).toBeGreaterThan(4.5);
    expect(contrastRatio(ramp(650), lightGrey)).toBeGreaterThan(4.5);
    expect(contrastRatio(ramp(600), white)).toBeGreaterThan(4.5);
    expect(contrastRatio(ramp(350), black)).toBeGreaterThan(4.5);
    expect(contrastRatio(ramp(400), black)).toBeGreaterThan(4.5);
  });

  it("clears 3:1 for the focus ring and 4.5:1 for brand text", () => {
    expect(contrastRatio(blue(600), white)).toBeGreaterThan(3);
    expect(valueOf("--ring", ROOT_DARK)).toBe("var(--brand-400)");
    expect(contrastRatio(blue(400), black)).toBeGreaterThan(3);
    expect(contrastRatio(blue(600), white)).toBeGreaterThan(4.5);
    expect(contrastRatio(blue(300), black)).toBeGreaterThan(4.5);
    expect(contrastRatio(blue(800), blue(50))).toBeGreaterThan(4.5);
  });
});
