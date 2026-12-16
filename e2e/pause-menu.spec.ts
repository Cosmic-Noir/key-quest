import { expect, Locator, Page, test } from "@playwright/test";

const openAdvancedPauseSettings = async (page: Page) => {
  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /start level/i }).click();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: /difficulty/i }).click();

  const advancedSettings = page.getByRole("button", {
    name: /advanced settings/i,
  });
  await advancedSettings.click();
  await expect(advancedSettings).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".advanced-settings_details")).toBeVisible();
};

const renderedVisibility = async (locator: Locator) =>
  locator.evaluate((element) => {
    const viewport = {
      left: 0,
      top: 0,
      right: window.innerWidth,
      bottom: window.innerHeight,
    };
    let visible = { ...viewport };
    let ancestor = element.parentElement;

    while (ancestor) {
      const style = getComputedStyle(ancestor);
      if (/(auto|hidden|scroll|clip)/.test(`${style.overflow}${style.overflowX}${style.overflowY}`)) {
        const rect = ancestor.getBoundingClientRect();
        visible = {
          left: Math.max(visible.left, rect.left),
          top: Math.max(visible.top, rect.top),
          right: Math.min(visible.right, rect.right),
          bottom: Math.min(visible.bottom, rect.bottom),
        };
      }
      ancestor = ancestor.parentElement;
    }

    const rect = element.getBoundingClientRect();
    return {
      height: rect.height,
      visibleHeight: Math.max(
        0,
        Math.min(rect.bottom, visible.bottom) - Math.max(rect.top, visible.top)
      ),
      visibleWidth: Math.max(
        0,
        Math.min(rect.right, visible.right) - Math.max(rect.left, visible.left)
      ),
      width: rect.width,
    };
  });

test("expanded advanced settings render both slider scales inside the pause panel", async ({
  page,
}) => {
  // This CSS viewport matches the attached 1200×1064 screenshot at display scaling.
  const viewport = { width: 768, height: 681 };
  await page.setViewportSize(viewport);
  await openAdvancedPauseSettings(page);

  const pausePanel = page.locator(".pause-menu");
  const pauseBox = await pausePanel.boundingBox();
  expect(pauseBox).not.toBeNull();
  expect(pauseBox!.x).toBeGreaterThanOrEqual(12);
  expect(pauseBox!.y).toBeGreaterThanOrEqual(12);
  expect(pauseBox!.x + pauseBox!.width).toBeLessThanOrEqual(viewport.width - 12);
  expect(pauseBox!.y + pauseBox!.height).toBeLessThanOrEqual(viewport.height - 12);

  const sliders = page.locator(".advanced-settings_slider");
  await expect(sliders).toHaveCount(2);
  await expect
    .poll(async () => (await renderedVisibility(sliders.last())).visibleHeight)
    .toBeGreaterThan(20);

  for (let index = 0; index < 2; index += 1) {
    const visibility = await renderedVisibility(sliders.nth(index));
    expect(visibility.width).toBeGreaterThan(200);
    expect(visibility.height).toBeGreaterThan(20);
    expect(visibility.visibleWidth).toBe(visibility.width);
    expect(visibility.visibleHeight).toBe(visibility.height);
  }
});
