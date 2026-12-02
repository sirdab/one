# Moving a product to Sirdab One

Product migrations are still pending. This extraction does not change `sirdab/apps`, Uqail, or their production deployments. Test each migration against a published alpha or the verified tarball before removing the old packages.

| Existing import or setup                                                                 | One replacement                                                                                        |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@sirdab/ui` or `@uqail/ui`                                                              | `@sirdab/one`                                                                                          |
| `@sirdab/ui/components/ui/button` or equivalent Uqail component path                     | `@sirdab/one/components/button`                                                                        |
| `@sirdab/ui/button` or `@uqail/ui/button`                                                | `@sirdab/one/components/button`                                                                        |
| `@sirdab/ui/theme-provider` or Uqail equivalent                                          | `@sirdab/one/theme-provider`, or the combined `OneProvider`                                            |
| `@sirdab/foundation`, `@uqail/foundation`, or `@sirdab/ui/foundation` helper exports     | `@sirdab/one/foundation`                                                                               |
| UI icon module such as `icons/shell`                                                     | `@sirdab/one/icons/shell`                                                                              |
| UI hook such as `hooks/use-mobile`                                                       | `@sirdab/one/hooks/use-mobile`                                                                         |
| UI helper such as `lib/utils`                                                            | `@sirdab/one/lib/utils`                                                                                |
| Foundation CSS, Tailwind bridge and component scanning                                   | Import `@sirdab/one/styles.css` once                                                                   |
| Inter and IBM Plex Arabic loading owned by the old UI package                            | Optional `@sirdab/one/fonts.css`                                                                       |
| Host copies of `/flags` and the Riyal font                                               | Package-owned assets, resolved by the bundler                                                          |
| `buttonVariants` called in a Server Component                                            | Root export or `@sirdab/one/components/button-variants`                                                |
| `@uqail/ui/lookbook`                                                                     | Public One docs/lookbook site; no product runtime dependency                                           |
| Transportation's vendored `combobox` (`Combobox`, `ComboboxOption<T>`, `ComboboxLabels`) | `@sirdab/one/components/search-select` (`SearchSelect`, `SearchSelectOption<T>`, `SearchSelectLabels`) |
| Transportation's vendored cmdk-free `command`                                            | `@sirdab/one/components/listbox` (`Listbox*`, `listboxMatches`)                                        |
| Transportation's vendored `date-picker` (ISO strings, ranges)                            | `@sirdab/one/components/date-picker` (subpath only)                                                    |
| Vendored `direction-provider`                                                            | `DirectionProvider` from `@sirdab/one`                                                                 |
| Vendored `INPUT_TEXT_CLASSES`                                                            | `FIELD_VALUE` from `@sirdab/one/components/field-chrome`                                               |
| Vendored `AppIcon` type                                                                  | `IconComponent` from `@sirdab/one/icons/house-icon`                                                    |

Install React 19 and the alpha package. No Next peer dependency or Tailwind setup is required to use components. A host can keep Tailwind for its own layout. Remove obsolete package aliases, workspace source paths, `transpilePackages`, scanner entries and package-specific overrides only after the product's own tests pass. Do not remove an override used by unrelated product dependencies.

**Hosts that run Tailwind v4 themselves** (most product apps) load One into their own Tailwind entry so every utility, theirs and One's, is generated in one pass:

```css
@import "tailwindcss" source("../");
@import "@sirdab/one/shadcn-bridge.css" layer(base);
@import "@sirdab/one/foundation.css" layer(base);
@import "@sirdab/one/tailwind.css";
```

Do not also import `@sirdab/one/styles.css` there. Its precompiled utilities would come after the host's and override responsive variants. `styles.css` is for hosts without Tailwind.

Markup written for `@sirdab/ui`'s padded Card and default-filled Badge can alias `LegacyCard as Card` (and its parts) and `LegacyBadge as Badge` until it moves to One's Card sections and badge tones.

At the app entry or Next root layout:

```tsx
import "@sirdab/one/styles.css";
import "@sirdab/one/fonts.css";
import { OneProvider } from "@sirdab/one";

<OneProvider dir="rtl" defaultTheme="light">
  {children}
</OneProvider>;
```

`OneProvider` accepts `children`, `dir?: "ltr" | "rtl"`, `defaultTheme?: "light" | "dark" | "system"` and `nonce?: string`. Its default is light. Pass an existing CSP nonce where needed. The host still sets `<html lang="ar" dir="rtl">`; the provider supplies component direction context and theme behavior. In Next, put `suppressHydrationWarning` on `html` because theme initialization updates its class.

The standalone `ThemeProvider` remains available for apps already composing their own providers. Avoid nesting it around `OneProvider`. If a theme switcher uses `useTheme` from `next-themes`, declare that direct dependency in the host; do not rely on transitive imports. The fixtures demonstrate this setup.

Keep Arabic copy and control labels in the product. Use the existing localization providers for dialog/select close and search labels. Preserve phone-number LTR isolation inside RTL pages, logical drawer sides, semantic tokens and the Uqail-derived visual language. The fonts stylesheet is optional when a host already loads its own matching fonts; the Riyal asset required by the foundation ships with the main styles.

Run the product's production build, keyboard and mobile flows in both directions and themes, plus a deployment beneath its real URL prefix. Check flags, fonts, overlays, toast/portal placement and CSP. A passing One fixture is packaging evidence, not proof that a product migration is complete.

## Moving the Sirdab portals from Chakra UI to One

This section is for `sirdab-portal` (the merchant and partner portals), which today renders Chakra UI v2 through one theme file, `libs/shared/src/lib/constants/theme.ts`. It maps that system onto One with the Sirdab style. It is a plan drawn from reading both codebases; no portal screen has been moved yet, so treat every row as a starting point to verify.

### Before the first screen

- **React 19.** One needs `react` and `react-dom` `^19.2.4`; the portal runs React 18.3.1 with Chakra v2. Whether the portal's Chakra version runs cleanly on React 19 has not been tested. That answer decides the shape of the move: if it does, upgrade React first and replace Chakra screen by screen; if it does not, a whole app moves at once. One's React 19 requirement is fixed for the alpha.
- **Layout needs a replacement too.** Most of the portal's Chakra usage is layout: `Text` (823 files), `Stack` (742), `Box` (484), `Flex` (420), `HStack` (272), `SimpleGrid` (187). One has no layout components. A host uses Tailwind v4 utilities for layout and One's type roles (`text-body`, `text-heading-sm`) for text. Set Tailwind up as shown above under "Hosts that run Tailwind v4 themselves".
- **Turn on the Sirdab style.** Import `@sirdab/one/sirdab.css` in the same layer as `foundation.css`, import `@sirdab/one/sirdab-fonts.css`, and set `data-style="sirdab"` on `<html>` (in `index.html` for the Vite apps). The portal already sets `lang` and `dir` on the root in `handleLayout`, which is what One reads.
- **Direction.** Chakra's theme has no direction, so the portal carries `_rtl` overrides, `[dir='rtl']` CSS patches and an `isRTL` prop on many components. One's components use logical properties and take direction from `OneProvider dir`. Those patches go away with each component they patch.
- **Fonts.** The portal loads Inter for English and Almarai for Arabic by swapping the whole theme. The Sirdab style keeps Almarai and replaces Inter with Albert Sans, switched by `lang` in CSS with no theme swap.

### Theme values

| Portal (Chakra theme)                                              | One, Sirdab style                                                                                |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| `primary.500` `#008489` (teal), white label                        | `--primary`, Sirdab Blue `#2260F8`, white label                                                  |
| `primary.50` / `primary.600` selected tab, selected row            | `--brand-subtle` / `--brand-subtle-foreground`, or the neutral selected wash                     |
| `gray.50` canvas, white borderless cards                           | white page and cards with a one pixel ring; `bg-surface-sunken` (Light Grey) for a tinted canvas |
| `gray.200` borders                                                 | `--border`                                                                                       |
| `gray.500` placeholder, `gray.600` to `gray.900` text              | `text-subtle`, `text-muted-foreground`, `text-foreground`                                        |
| `red.500` error                                                    | `text-destructive` under the field; no red border or fill                                        |
| Button radius 8px, weight 600, `textTransform: capitalize`         | square, weight 500, no case transform; write labels in sentence case                             |
| Field height 40px, `gray.50` fill, 2px `primary.500` focus outline | 40px, transparent fill, Sirdab Blue border plus ring on focus                                    |
| Menu and popover shadow `10px 15px 50px`                           | a one pixel ring, no shadow                                                                      |
| Modal radius `3xl`, dark overlay                                   | square dialog, Sirdab Black scrim at 45%                                                         |
| `secondary` indigo palette, 13 hue palettes                        | no equivalent; see status tags below                                                             |

### Components

| Portal                                                       | One                                                                                                   |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `Button variant="primary"` or `colorScheme="primary"`        | `Button` (default variant)                                                                            |
| `secondary`, `outline`, `outlinePrimary`, `outlineSecondary` | `Button variant="secondary"` (`outline` on a tinted surface)                                          |
| `ghost`, `subtle`, `subtleWhite`                             | `Button variant="ghost"`                                                                              |
| `danger`, `outlineDanger`, `subtleDanger`                    | `Button variant="destructive"` (a red outline), inside a confirming `Dialog`                          |
| `dangerSolid`                                                | none: One has no red fill. Confirm in a `Dialog` whose action names the consequence                   |
| `link`, `inlineLink`                                         | `Button variant="link"`                                                                               |
| `togglePill`                                                 | `FilterChip`, or `Toggle`                                                                             |
| sizes `lg` 44, `md` 40, `row` 36, `sm` 32                    | `touch`, `xl`, `lg`, default                                                                          |
| `IconButton`                                                 | `Button size="icon"` with a `hint`                                                                    |
| shared `Input` (label, error, react-hook-form)               | `Field` with `Input`                                                                                  |
| `TextAreaInput`                                              | `Field` with `Textarea`                                                                               |
| `Select`, `AsyncSelect` (chakra-react-select)                | `Select` for a short fixed list; `SearchSelect` for search, multi-select, server paging and create    |
| `DatePicker`, `DateRangeFields` (react-datepicker)           | `@sirdab/one/components/date-picker` (`DatePicker`, `DateRangePicker`, `DateTimePicker`, ISO strings) |
| `PhoneNumberInput` (react-phone-number-input)                | `PhoneInput`                                                                                          |
| `CodeVerification` (`PinInput`)                              | `InputOTP`                                                                                            |
| `CheckboxInput`, `RadioInput`, `Switch`                      | `Checkbox`, `RadioGroup`, `Switch`                                                                    |
| `Modal`, `AlertDialog`, `ConfirmDialog`                      | `Dialog`                                                                                              |
| `Drawer`, `PageDrawer` (149 uses)                            | `Sheet`; `FormSheet` for a form with a footer                                                         |
| `Menu`                                                       | `DropdownMenu`                                                                                        |
| `Popover`, `Tooltip`                                         | `Popover`; the `hint` prop, or `Tooltip`                                                              |
| `useToast` (346 files)                                       | `toast` from `sonner` with One's `Toaster`                                                            |
| `Tabs` (`line`, `segmented`, `raised`), `StatusTabs`         | `Tabs variant="underline"` or `"segmented"`; `Segmented` for a mode switch                            |
| `Tag`, `StatusTag`, `SkBadge`                                | `Badge tone` for a status, `Badge variant` for a tag                                                  |
| `Alert`, `PageAlert`, `InfoBanner`                           | `Alert`, `Callout`                                                                                    |
| `Card`, `CardHeader`, `CardBody`                             | `Card`, `CardHeader`, `CardContent` (or `LegacyCard` while markup moves)                              |
| `SectionTitle`, `SectionDataItem`, `PageHeaderBar`           | `PageHeader`, `DetailList`, `DetailItem`, `FactStrip`                                                 |
| `EmptyTable`                                                 | `EmptyState`                                                                                          |
| `Spinner`, `Skeleton`, `Progress`, `Avatar`, `Divider`       | `Spinner`, `Skeleton`, `Progress`, `Avatar`, `Separator`                                              |
| `Sidebar`, `Navbar`, `GlobalSearch`                          | `Sidebar` family, `Palette` or `Command`                                                              |
| `Breadcrumb`, `Collapse`, `Accordion`                        | `Breadcrumb`, `Collapsible` (one panel at a time is the host's state)                                 |
| `DropZone`, `FileUpload`, `ImageGridUpload`                  | `Dropzone`, `ImageUploader`                                                                           |
| `@chakra-ui/icons`, 274 local SVGs                           | house icons through `Icon` (`@sirdab/one/icons/*`)                                                    |

### What One does not have yet

These are the portal patterns with no One component today. They are the work to schedule before, not during, a screen migration.

- **The data table.** The portal's `Table` and `TablePage` (127 and 113 uses) have sticky columns, drag to reorder, resize, row selection with a bulk bar, a column manager and filter menus. One has the `Table` primitives, `Pagination`, `FilterChip` and `FilterTrigger`, but no assembled working list. Uqail has one (`data-table`, `data-table-bulk-bar`, `data-table-columns-menu`, `filter-bar`) that has not been brought into One.
- **More status colours.** The portal colours about thirty order states with seventeen tag variants. One has five tones that answer "whose move is it" (neutral, attention, warning, critical, success). Either map the states onto those five, which is the simpler read, or add tones. Uqail has since added an `info` tone that One lacks.
- **Steppers and wizards.** `Wizard`, `ModalWizard` and `UploadWizard` are custom in the portal. One has `Progress` and `Timeline` but no stepper.
- **Number stepper, radio cards, checkbox cards, rating stars.** Compose from `Input`, `RadioGroup`, `Checkbox` and `Item`, or add them.
- **Maps, the carousel, reCAPTCHA, Calendly.** Product integrations. They stay in the portal and take their colours from tokens.
- **Charts.** The portal uses chart.js in three places. One's `Chart` wraps recharts; moving is optional.
- **Icons.** The brandbook names Phosphor Light for outline icons. One renders its own house icons. Which set the portals use is an open decision.
