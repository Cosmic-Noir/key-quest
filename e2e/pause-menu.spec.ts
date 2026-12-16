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
  await expect
    .poll(() =>
      page
        .locator(".advanced-settings")
        .evaluate((element) => element.getBoundingClientRect().height)
    )
    .toBeGreaterThan(350);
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

test("expanded advanced settings keep ranks visible and expose unclipped controls", async ({
  page,
}) => {
  // This CSS viewport matches the display-scaled screenshots from playtesting.
  const viewport = { width: 768, height: 804 };
  await page.setViewportSize(viewport);
  await openAdvancedPauseSettings(page);

  const pausePanel = page.locator(".pause-menu");
  const pauseBox = await pausePanel.boundingBox();
  expect(pauseBox).not.toBeNull();
  expect(pauseBox!.x).toBeGreaterThanOrEqual(12);
  expect(pauseBox!.x + pauseBox!.width).toBeLessThanOrEqual(viewport.width - 12);

  const ranks = page.locator(".difficulties-container");
  await expect
    .poll(async () => (await renderedVisibility(ranks)).visibleHeight)
    .toBeGreaterThan(40);
  const rankVisibility = await renderedVisibility(ranks);
  expect(rankVisibility.visibleHeight).toBe(rankVisibility.height);
  expect(rankVisibility.visibleWidth).toBe(rankVisibility.width);

  const layout = await page.evaluate(() => {
    const rect = (selector: string) =>
      document.querySelector(selector)!.getBoundingClientRect();
    const overlay = document.querySelector(".show-pause-menu")!;
    const content = document.querySelector(".pause-menu__content")!;
    const pause = rect(".pause-menu");
    const difficulty = rect(".pause-menu .difficulty-selection");
    const accordion = rect(".advanced-settings");

    return {
      accordionBottom: accordion.bottom,
      contentBottom: rect(".pause-menu__content").bottom,
      contentClientHeight: content.clientHeight,
      contentScrollHeight: content.scrollHeight,
      difficultyBottom: difficulty.bottom,
      overlayClientHeight: overlay.clientHeight,
      overlayScrollHeight: overlay.scrollHeight,
      overlayScrollTop: overlay.scrollTop,
      pauseBottom: pause.bottom,
    };
  });

  expect(layout.overlayScrollTop).toBe(0);
  expect(layout.accordionBottom).toBeLessThanOrEqual(layout.difficultyBottom);
  expect(layout.difficultyBottom).toBeLessThanOrEqual(layout.contentBottom);
  expect(layout.contentBottom).toBeLessThanOrEqual(layout.pauseBottom);
  expect(layout.contentScrollHeight).toBeLessThanOrEqual(layout.contentClientHeight + 1);
  expect(layout.overlayScrollHeight).toBeGreaterThan(layout.overlayClientHeight);

  const sliders = page.locator(".advanced-settings_slider");
  await expect(sliders).toHaveCount(2);

  for (let index = 0; index < 2; index += 1) {
    const slider = sliders.nth(index);
    await slider.scrollIntoViewIfNeeded();
    const visibility = await renderedVisibility(slider);
    expect(visibility.width).toBeGreaterThan(200);
    expect(visibility.height).toBeGreaterThan(20);
    expect(visibility.visibleWidth).toBe(visibility.width);
    expect(visibility.visibleHeight).toBe(visibility.height);
  }

  await page.locator(".show-pause-menu").evaluate((element) =>
    element.scrollTo({ top: element.scrollHeight })
  );
  const bottomEdges = await page.evaluate(() => {
    const pause = document.querySelector(".pause-menu")!.getBoundingClientRect();
    const accordion = document
      .querySelector(".advanced-settings")!
      .getBoundingClientRect();
    return { accordionBottom: accordion.bottom, pauseBottom: pause.bottom };
  });
  expect(bottomEdges.accordionBottom).toBeGreaterThan(12);
  expect(bottomEdges.accordionBottom).toBeLessThan(viewport.height - 12);
  expect(bottomEdges.pauseBottom).toBeLessThanOrEqual(viewport.height - 12);
});
