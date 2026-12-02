# Changelog

## 0.1.0-alpha.4 (unreleased)

A second style. One now carries two foundations under the same components: the default One style (Uqail, the TMS, the CRM) and the Sirdab style, for Sirdab's own brand after the November 2026 rebrand.

- New `@sirdab/one/sirdab.css`: the Sirdab foundation. It applies under `<html data-style="sirdab">` and only re-points tokens `foundation.css` already owns, so no component changed. It follows the Sirdab brand site, which is built on One: Sirdab Black `#111113` ink on white, an ink action, a Sirdab Blue `#2260F8` brand ramp, square corners, flat cards, light paragraphs and display type, regular headings. One's neutrals, focus ring and floating elevation are kept. Light, dark, `.light` and `.dark` islands, Arabic and RTL all follow.
- New `@sirdab/one/sirdab-fonts.css`: Albert Sans (300 to 700) and Almarai (300, 400, 700, 800), from Fontsource under OFL 1.1, separate from `fonts.css` so a host downloads only its own style's faces.
- `packages/one/STYLES.md` records what the style changes, the rulings behind it and how to change it. A scope test pins every Sirdab token to the scopes foundation declares it on, and a contrast test pins the pairs the brand measures.
- The lookbook has a Style switch (One, Sirdab), remembered per browser and linkable with `?style=sirdab`. The consumer fixtures install the tarball and check the Sirdab stylesheet and fonts in Next.js and Vite, including an accessibility pass.
- The migration guide gains a section for moving the Sirdab portals from Chakra UI onto One with the Sirdab style.

The default style is unchanged: a host that does not set `data-style` renders exactly as before.

## 0.1.0-alpha.3 (unreleased)

- Identity tile tokens: `--tile-{green,purple,blue,teal,amber,rose}-{bg,fg}` in light and dark, mapped to `bg-tile-*-bg` and `text-tile-*-fg`. Transportation colours its workspace and person initials marks with them; without the tokens those marks rendered untinted.

## 0.1.0-alpha.2 (unreleased)

Fixes found moving RahafbySirdab and transportation onto One.

- Tailwind hosts: `foundation.css` and `shadcn-bridge.css` are exported. A host that runs Tailwind v4 imports them with `tailwind.css` into its own Tailwind entry and must not import `styles.css` too: `styles.css`'s precompiled utilities land after the host's and override its responsive variants (`hidden md:table-cell` stayed hidden). The migration guide shows both setups.
- Bundle size: each icon is its own module, re-exported by `icons/general`, `icons/shell`, `icons/system` and `icons/catalogue`, with `"use client"` on the icon files instead of the group barrels. Turbopack used to ship whole groups (about 28 KB gzip) for a handful of icons.
- `DirectionProvider` lives in its own module (`@sirdab/one/direction-provider`), so it no longer pulls in next-themes or the tooltip provider.
- New `ButtonBase` and `InputBase`: Button and Input without the tooltip machinery, for public pages with tight budgets.
- New `LegacyCard`, `LegacyCardHeader`, `LegacyCardTitle`, `LegacyCardDescription` and `LegacyCardContent`: the padded, bordered pre-One card contract, for markup written against `@sirdab/ui` (aliased like `LegacyBadge`).
- Table rows use `--row-height` as a minimum, so wrapped cell content grows the row instead of overlapping the next one.
- Arabic glyphs in Latin text fall back to IBM Plex Sans Arabic instead of the OS font.

## 0.1.0-alpha.1 (unreleased)

Adds the pieces the transportation (TMS) app had built in its vendored copy of the UI, so it can drop that copy and use `@sirdab/one` instead.

- New components: `page-header` (`PageHeader`), `detail-list` (`DetailList`, `DetailItem`, `FactStrip`, `FactStripItem`), `form-sheet` (`FormSheet`).
- New `date-picker` subpath with `DatePicker`, `DateRangePicker` and `DateTimePicker`. These take ISO date strings, open as a sheet on narrow screens, and support ranges. They are not in the root export, because the root `DatePicker` and `DateTimePicker` (from `date-time-picker`, which take `Date` values) keep their names.
- New `search-select` (`SearchSelect`): single or multi selection, a static option list or server search with paging, groups, disabled reasons and a create action. It is built on the new cmdk-free `listbox` primitive. The existing `Combobox` tag picker is unchanged.
- `select` exports `selectTriggerChrome` and `SelectTriggerVariant`, so custom pickers can draw triggers that match `SelectTrigger`. `sheet` exports `useInsideSheet`.
- `DirectionProvider` sets component direction for hosts that manage their own theme instead of using `OneProvider`'s.

## 0.1.0-alpha.0 (unreleased)

- Extracts the shared Sirdab design system, preserving its Uqail-derived visual language, React components, semantic foundation, Arabic/RTL behavior and light/dark/system themes.
- Defines one public package, `@sirdab/one`, with compiled JavaScript, declarations, precompiled component styles, optional fonts and `OneProvider`.
- Adds isolated Next App Router 16.2.10 and Vite consumer templates, tarball auditing, production browser smoke and package-size regression checks.
- Ships the token linter as a `one-lint-tokens` bin.
- Adds CI, GitHub Pages deployment configuration, a manual alpha release workflow that attaches the verified tarball to a GitHub Release and product migration guidance.

The alpha is not published by this change. Product migrations and production adoption are pending. Release readiness depends on the integration owner's authoritative checks and green CI.
