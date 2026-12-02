import assert from "node:assert/strict";
import { expect } from "@playwright/test";

const SIRDAB_BLUE = "rgb(34, 96, 248)";
const SIRDAB_BLACK = "rgb(17, 17, 19)";

const primaryButton = (page) =>
  page.locator('.lookbook-specimens [data-slot="button"]').first();

async function paint(locator) {
  return locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      radius: style.borderTopLeftRadius,
      font: style.fontFamily,
      shadow: style.boxShadow,
    };
  });
}

/**
 * The lookbook switches between One's two styles by setting data-style on
 * the root. Same components, two foundations: this checks that the switch
 * re-points colour, corner, elevation and type, survives a reload without a
 * flash, follows dark mode and Arabic, and never leaks outside the lookbook.
 */
export async function checkStyleSwitch(browser, origin, artifacts) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${origin}/lookbook/en/buttons/`);
  await page.evaluate(() => document.fonts.ready);
  const root = page.locator("html");
  const style = page.getByRole("radiogroup", { name: "Style", exact: true });
  await expect(style).toBeVisible();
  await expect(root).not.toHaveAttribute("data-style", "sirdab");
  await expect(style.locator('[aria-checked="true"]')).toHaveAttribute(
    "value",
    "one",
  );

  const one = await paint(primaryButton(page));
  assert.notEqual(one.background, SIRDAB_BLUE, "One keeps the ink action");
  assert.notEqual(one.radius, "0px", "One keeps its rounded corners");
  assert.match(one.font, /Inter/, "One keeps Inter");

  await style.getByRole("radio", { name: "Sirdab", exact: true }).click();
  await expect(root).toHaveAttribute("data-style", "sirdab");
  await page.evaluate(() => document.fonts.ready);
  // Colours transition, so wait for the settled value before reading the rest.
  await expect(primaryButton(page), "Sirdab action is Sirdab Blue").toHaveCSS(
    "background-color",
    SIRDAB_BLUE,
  );
  const sirdab = await paint(primaryButton(page));
  assert.equal(sirdab.radius, "0px", "Sirdab corners are square");
  assert.match(sirdab.font, /"Albert Sans"/, "Sirdab Latin is Albert Sans");
  assert.equal(
    await page.evaluate(() => document.fonts.check('16px "Albert Sans"')),
    true,
    "Albert Sans is served by the package",
  );
  const card = page.locator('.lookbook-specimens [data-slot="card"]').first();
  if ((await card.count()) > 0) {
    assert.doesNotMatch(
      (await paint(card)).shadow,
      /\d+px \d+px [1-9]\d*px/,
      "Sirdab cards carry no blurred shadow",
    );
  }
  await page.screenshot({
    animations: "disabled",
    path: `${artifacts}/style-sirdab-buttons.png`,
  });

  // A stored choice paints before hydration: no flash of the other style.
  await page.route("**/*.js", (route) => route.abort());
  await page.reload();
  await expect(root).toHaveAttribute("data-style", "sirdab");
  const initial = page.locator(
    '.lookbook-switches [data-style-initial]:visible [aria-checked="true"]',
  );
  await expect(initial).toHaveAttribute("value", "sirdab");
  await expect(primaryButton(page)).toHaveCSS("background-color", SIRDAB_BLUE);
  await page.unroute("**/*.js");
  await page.reload();
  await expect(
    style.locator('[aria-checked="true"]'),
    "the live control agrees with the stored style",
  ).toHaveAttribute("value", "sirdab");

  // Dark mode: Sirdab Black ground, the action stays Sirdab Blue.
  await page
    .getByRole("radiogroup", { name: "Theme", exact: true })
    .getByRole("radio", { name: "Dark" })
    .click();
  await expect(root).toHaveClass(/dark/);
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    SIRDAB_BLACK,
  );
  await expect(primaryButton(page)).toHaveCSS("background-color", SIRDAB_BLUE);
  await page.screenshot({
    animations: "disabled",
    path: `${artifacts}/style-sirdab-buttons-dark.png`,
  });
  await page
    .getByRole("radiogroup", { name: "Theme", exact: true })
    .getByRole("radio", { name: "Light" })
    .click();
  await expect(root).not.toHaveClass(/dark/);

  // The tooltip is an ink chip, not an action, so it must not turn blue.
  await page.goto(`${origin}/lookbook/en/tooltip/`);
  await page
    .locator('.lookbook-specimens [data-slot="tooltip-trigger"]')
    .first()
    .hover();
  const tooltip = page.locator('[data-slot="tooltip-content"]').first();
  await expect(tooltip).toBeVisible();
  await expect(tooltip).toHaveCSS("background-color", SIRDAB_BLACK);

  // Arabic: Almarai leads, and the Latin rail stays on Albert Sans.
  await page.goto(`${origin}/lookbook/buttons/`);
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(root).toHaveAttribute("data-style", "sirdab");
  await page.evaluate(() => document.fonts.ready);
  const arabic = await paint(primaryButton(page));
  assert.match(
    arabic.font,
    /^SaudiRiyal, Almarai/,
    "Arabic leads with Almarai",
  );
  assert.equal(
    await page.evaluate(() => document.fonts.check('16px "Almarai"', "سرداب")),
    true,
    "Almarai is served by the package",
  );
  assert.match(
    await page
      .locator(".lookbook-rail a")
      .first()
      .evaluate((element) => getComputedStyle(element).fontFamily),
    /^SaudiRiyal, "Albert Sans"/,
    "a Latin island inside Arabic returns to Albert Sans",
  );
  await page.screenshot({
    animations: "disabled",
    path: `${artifacts}/style-sirdab-buttons-arabic.png`,
  });

  // Only the lookbook wears a style; the rest of the site stays on One.
  await page.goto(`${origin}/`);
  await expect(root).not.toHaveAttribute("data-style", "sirdab");
  await page.goto(`${origin}/lookbook/en/buttons/`);
  await expect(root).toHaveAttribute("data-style", "sirdab");
  await page.getByRole("link", { name: "Docs", exact: true }).click();
  await page.waitForURL(/\/docs\/$/);
  await expect(root).not.toHaveAttribute("data-style", "sirdab");

  // Back to One: every value returns, nothing lingers.
  await page.goto(`${origin}/lookbook/en/buttons/`);
  await style.getByRole("radio", { name: "One", exact: true }).click();
  await expect(root).not.toHaveAttribute("data-style", "sirdab");
  await expect(primaryButton(page)).toHaveCSS(
    "background-color",
    one.background,
  );
  assert.deepEqual(await paint(primaryButton(page)), one);

  // A deep link can ask for a style without touching storage first.
  await page.evaluate(() => localStorage.removeItem("one-style"));
  await page.goto(`${origin}/lookbook/en/buttons/?style=sirdab`);
  await expect(root).toHaveAttribute("data-style", "sirdab");

  assert.deepEqual(errors, []);
  await page.close();
}
