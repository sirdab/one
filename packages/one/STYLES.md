# Styles: one set of components, two foundations

One ships two styles. They share every component, hook and helper; they differ
only in the foundation the components read.

| Style    | Who it is for                                        | How it turns on              | Foundation file                 |
| -------- | ---------------------------------------------------- | ---------------------------- | ------------------------------- |
| `one`    | Uqail, the TMS, the CRM, internal tools              | the default, nothing to set  | `src/foundation/foundation.css` |
| `sirdab` | Sirdab's own brand: the portals, sirdab.com surfaces | `<html data-style="sirdab">` | `src/foundation/sirdab.css`     |

A style is a stylesheet of token values and nothing else. There is no second
copy of a component and no `if (style === ...)` in component code. A bug in a
component is a bug in both styles and is fixed once; a visual difference
between the styles is always a line in `sirdab.css`.

## Turning on the Sirdab style

```tsx
import "@sirdab/one/styles.css";
import "@sirdab/one/sirdab.css";
import "@sirdab/one/sirdab-fonts.css"; // Optional if the host loads Albert Sans and Almarai itself.
```

```html
<html lang="ar" dir="rtl" data-style="sirdab"></html>
```

Both steps are needed. The stylesheet does nothing without the attribute, so a
host can ship it and decide per page. The attribute goes on the root element:
the style is a property of the document, like `lang`, and is not designed to
be mixed on one page. Light and dark still work the usual way, on the root and
on `.light` and `.dark` islands.

A host that runs Tailwind v4 itself imports the file beside the other
foundation files, in the same layer:

```css
@import "tailwindcss" source("../");
@import "@sirdab/one/shadcn-bridge.css" layer(base);
@import "@sirdab/one/foundation.css" layer(base);
@import "@sirdab/one/sirdab.css" layer(base);
@import "@sirdab/one/tailwind.css";
```

Keep it in the same layer as `foundation.css`. Inside one layer the import
order does not matter: every Sirdab selector outranks the foundation selector
it replaces. With the precompiled `styles.css` the file is unlayered, so it
wins over the layered foundation from anywhere in the import list.

## What the Sirdab style changes

Values come from the Sirdab brandbook (The Branx, November 2026).

| Area           | One                                   | Sirdab                                                                         | Brandbook source                                               |
| -------------- | ------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Action         | ink (`--primary` is the foreground)   | Sirdab Blue `#2260F8`, white label                                             | "Sirdab Blue is our brand color"; white on blue measures 5.1:1 |
| Text           | ink `oklch(16.8% 0 0)`                | Sirdab Black `#111113`                                                         | primary palette                                                |
| Neutrals       | chroma-zero ramp                      | a cool ramp that lands on Light Grey `#F0F0F0` (step 62) and the brand's greys | primary palette, gradient tool                                 |
| Rail, sunken   | `#FAFAFA`, `#F4F4F4`                  | Light Grey `#F0F0F0`                                                           | "White and Light Grey give space and clarity"                  |
| Brand ramp     | teal                                  | blue, 300 `#8FB0FF`, 600 `#2260F8`, 900 `#103662`                              | linear blue gradient stops                                     |
| Corners        | 4 to 24px                             | 0 on the whole scale; `rounded-full` keeps the pill and the circle             | "flat white cards, with square corners"                        |
| Elevation      | layered shadows                       | none; cards, popovers and dialogs wear a one pixel ring                        | "no shadows"                                                   |
| Floating panel | frosted, 90% over an 8px blur         | solid                                                                          | flat UI                                                        |
| Scrim          | a light veil with a 2.5px blur        | Sirdab Black at 45%, no blur                                                   | "add a dark overlay"                                           |
| Focus          | 1.5px ink                             | 2px Sirdab Blue (the 400 step in dark)                                         | gradient tool                                                  |
| Latin type     | Inter                                 | Albert Sans                                                                    | typeface                                                       |
| Arabic type    | IBM Plex Sans Arabic                  | Almarai                                                                        | typeface                                                       |
| Headings       | medium (500)                          | `heading-xs` regular, `heading-sm` and `heading-md` light with -1% tracking    | typeface hierarchy                                             |
| Display        | 32, 36 and 48px                       | 32, 48 and 64px, light, -1% tracking                                           | Title 64px and Subtitle 32px                                   |
| Unread marker  | blue                                  | Signal Orange `#FD6944`                                                        | "orange appears only as a marker"                              |
| Quiet text     | `--secondary` 4.6:1, `--subtle` 3.4:1 | `--secondary` 5.3:1, `--subtle` 4.6:1                                          | "Every brand piece must meet WCAG 2.2, level AA"               |

Everything not in this table is shared: spacing, control heights, the type
sizes of the app roles, motion, z layers, status colours, breakpoints, the
table band, and every interaction.

### Rulings made for this style

These are decisions, written down so they are argued with here and not
rediscovered in a component.

- **The action is Sirdab Blue.** COLORS.md lets a product point `--primary` at
  its brand fill. For Sirdab's own brand that ruling is made at the style
  level. A host that wants the ink action back sets
  `--primary: var(--foreground)` and `--primary-foreground: var(--background)`
  on `:root[data-style="sirdab"]`; nothing else depends on the choice.
- **Blue also marks progress and selection.** Checkbox, radio, switch, slider,
  progress and the selected calendar day read `--primary`, so they are blue.
  The brandbook asks for exactly that: "Sirdab Blue marks progress".
- **The tooltip stays ink.** It is the one place One paints `--primary` as a
  surface instead of an action. The style re-points `--primary` on
  `[data-slot="tooltip-content"]` only, so a hint never looks like a button.
- **Shadows become rings, not nothing.** Card and page are the same white, so
  a card with no edge at all would vanish. Each shadow token is a one pixel
  ring in the alpha ramp, which is what One's dark scope already does.
- **A filled tag is square, a pill stays a pill.** `Badge variant="secondary"`
  squares off, as in the brandbook's interface studies. Outlined tags, status
  chips, avatars, switches and radios keep `--radius-full`.
- **Orange is not a button, a link or a status.** `--signal` exists for the
  hexagon marker and the unread dot. White on Signal Orange is 2.9:1 and
  fails, so `--signal-foreground` is Sirdab Black.
- **Contrast is AA here.** One tunes `--secondary` and `--subtle` by eye and
  accepts 3.4:1 for placeholders. The brandbook does not, so both move one
  step darker in this style.
- **App type keeps its sizes.** The brandbook's hierarchy is for marketing
  copy and says so ("this is not a web font style guide"). Dense screens keep
  One's 12, 13 and 14px roles and their weights; only headings and the
  display tier take the brand's light weight and tracking.

### Tokens only this style defines

| Token                 | Value                                      | Use                                               |
| --------------------- | ------------------------------------------ | ------------------------------------------------- |
| `--signal`            | `#FD6944`                                  | the hexagon marker, a focal point, the unread dot |
| `--signal-foreground` | `#111113`                                  | text on a Signal Orange block                     |
| `--gradient-brand`    | `#103662`, `#2260F8`, `#0673F0`, `#8FB0FF` | hero and cover backgrounds, sparingly             |
| `--gradient-signal`   | `#DF6137`, `#FD6944`, `#FFCABD`, `#FFEAE2` | high impact communications only                   |

They have no Tailwind utility. Use them in a host's own CSS
(`background: var(--gradient-brand)`), and only inside the Sirdab style.

## Arabic

Almarai ships four weights: 300, 400, 700 and 800. The Arabic block in
`sirdab.css` therefore names only those, where One's names 500 for IBM Plex.
Arabic keeps foundation's script knobs (5% larger, more line height, no
tracking), which is what the brandbook asks for: "give Arabic more line
height. Never add tracking". Latin inside Arabic (`lang="en"` or `.latin`)
returns to Albert Sans and the Latin weights.

## Changing a style

1. Change the value in `sirdab.css`, in the scope that matches where
   `foundation.css` declares the token: the root block for a token foundation
   declares on `:root`, the light and dark blocks for a token foundation
   declares on `.light` or `.dark`. `src/foundation/tests/sirdab-style.test.ts`
   fails if a scope is missed, because a `.light` or `.dark` island would
   otherwise fall back to the One value.
2. Do not add a selector that reaches into a component. The two existing
   exceptions (tooltip, filled tag) re-point a token on the element; they do
   not set `background` or `border-radius`, so they hold in any cascade layer
   and under any utility.
3. If the difference cannot be expressed as a token value, the component is
   missing a token. Add the token to `foundation.css` with the One value, use
   it in the component, then override it here. That is a design decision for
   both styles, not a Sirdab patch.
4. Run `pnpm nx run one:test` and look at the lookbook in both styles
   (`/lookbook?style=sirdab`), both themes and both directions.

## Adding a third style

Copy the shape, not the file: a new `src/foundation/<name>.css` scoped to
`:root[data-style="<name>"]`, exported from `package.json`, copied by
`scripts/build.mjs`, with a scope test beside the Sirdab one. Keep the list
short. Every style multiplies what a visual change has to be checked against.
