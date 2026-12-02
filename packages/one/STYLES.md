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

The reference is the Sirdab brand site (brand.sirdab.com), which is itself
built on One. It changes very little, and neither does this style. Where the
brand site and the brand's written rules agree, the style follows both. Where
the site is silent, One's value stays.

| Area        | One                          | Sirdab                                                         | Source                                                  |
| ----------- | ---------------------------- | -------------------------------------------------------------- | ------------------------------------------------------- |
| Ink         | `oklch(16.8% 0 0)`           | Sirdab Black `#111113`                                         | "Type and dark surfaces"                                |
| Page        | white                        | white, Sirdab Black in dark                                    | "White: base"                                           |
| Action      | ink (`--primary` is the ink) | ink, so Sirdab Black                                           | the brand site's buttons, switch and slider             |
| Brand ramp  | teal                         | blue, 300 `#8FB0FF`, 600 `#2260F8`, 900 `#103662`              | Sirdab Blue and the blue gradient stops                 |
| Corners     | 4 to 24px                    | 0 on the whole scale; `rounded-full` keeps the pill and circle | "square corners"                                        |
| Card        | a soft layered shadow        | flat, a hairline and no lift                                   | the brand site's outlined cards                         |
| Latin type  | Inter                        | Albert Sans                                                    | typeface                                                |
| Arabic type | IBM Plex Sans Arabic         | Almarai                                                        | typeface                                                |
| Paragraphs  | regular (400)                | light (300): `body-quiet`, `body-lg` and the document default  | "Light is the weight for titles and paragraphs"         |
| Headings    | medium (500)                 | regular (400)                                                  | the brand site's page and section titles                |
| Display     | 32, 36 and 48px              | 32, 48 and 64px, light, -1% tracking                           | Subtitle 32px and Title 64px                            |
| Unread dot  | blue                         | Signal Orange `#FD6944`                                        | "Signal Orange is our accent", the site's orange marker |

Everything not in this table is shared and reads One's value: the neutral
ramp, borders, the quiet text tiers, the focus ring, menu, popover and dialog
elevation, the frosted panel and scrim, spacing, control heights, the sizes
and weights of the dense interface roles (caption, label, body), motion, z
layers, status colours, breakpoints, and every interaction.

### Rulings made for this style

These are decisions, written down so they are argued with here and not
rediscovered in a component.

- **The action is ink, not blue.** Sirdab Blue is the brand colour, and the
  brand site spends it on brand moments: a panel, a hero tile, the logo. Its
  buttons, switch and slider are Sirdab Black. A screen where every control
  is blue stops reading as Sirdab and starts reading as a default theme. A
  host that wants one blue call to action, as the brand site has, gives that
  one button `bg-brand text-brand-foreground hover:bg-brand-hover`.
- **One's neutrals stay.** The brand site keeps One's grey ramp, borders and
  quiet text tiers, and they sit well beside Sirdab Black. The style does not
  tint them.
- **Light Grey is a canvas, not a ramp step.** The brand site puts white
  cards on a Light Grey `#F0F0F0` canvas. That is a layout choice a host
  makes, so the colour ships as `--light-grey` and no surface token is
  re-pointed at it.
- **Cards are flat, floating layers are not.** The brand asks for flat white
  cards with square corners and no shadows. `--shadow-card` is a hairline.
  Menus, popovers and dialogs keep One's elevation, as on the brand site: a
  layer that floats still has to read as floating.
- **Every corner on the scale is square.** The brand site squares `xs` to
  `2xl` and leaves its dialog and popover rounded. The written rule is
  "square corners", so this style squares the dialog, popover, shell and key
  cap as well. Badges, avatars, switches and radios keep `--radius-full`.
- **Light for reading, regular for headings, One's weights for controls.**
  Paragraph text and the display tier are light. Headings inside an app are
  regular, as on the brand site's hub. Labels, buttons, captions and table
  text keep One's weights so dense screens stay legible.
- **Orange is a marker.** `--signal` is for the hexagon marker, a focal point
  and the unread dot. White on Signal Orange is 2.9:1 and fails, so
  `--signal-foreground` is Sirdab Black. It is not a button, a link or a
  status colour.

### Tokens only this style defines

| Token                 | Value                                                   | Use                                               |
| --------------------- | ------------------------------------------------------- | ------------------------------------------------- |
| `--light-grey`        | `#F0F0F0`                                               | a page canvas behind white cards                  |
| `--signal`            | `#FD6944`                                               | the hexagon marker, a focal point, the unread dot |
| `--signal-foreground` | `#111113`                                               | text on a Signal Orange block                     |
| `--gradient-blue`     | 115 degrees: `#103662`, `#2260F8`, `#0673F0`, `#8FB0FF` | hero and cover backgrounds, sparingly             |
| `--gradient-orange`   | 115 degrees: `#DF6137`, `#FD6944`, `#FFCABD`, `#FFEAE2` | high impact communications only                   |

The two gradients carry the same names and values as on the brand site. None
of these has a Tailwind utility. Use them in a host's own CSS
(`background: var(--gradient-blue)`), and only inside the Sirdab style.
Sirdab Blue itself is `--brand` (`bg-brand`, `text-brand`).

## Arabic

Almarai ships four weights: 300, 400, 700 and 800. The Arabic block in
`sirdab.css` therefore names only those, where One's names 500 for IBM Plex.
Arabic keeps foundation's script knobs (5% larger, more line height, no
tracking), which is what the brand asks for: "give Arabic more line height.
Never add tracking". Latin inside Arabic (`lang="en"` or `.latin`) returns to
Albert Sans and the Latin weights.

## Changing a style

1. Change the value in `sirdab.css`, in the scope that matches where
   `foundation.css` declares the token: the root block for a token foundation
   declares on `:root`, the light and dark blocks for a token foundation
   declares on `.light` or `.dark`. `src/foundation/tests/sirdab-style.test.ts`
   fails if a scope is missed, because a `.light` or `.dark` island would
   otherwise fall back to the One value.
2. Do not add a selector that reaches into a component. The file has none,
   and a test keeps it that way.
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
