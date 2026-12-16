import { expect, Page, test } from "@playwright/test";

const openLevelSelection = async (page: Page, highestLevelUnlocked: number) => {
  await page.addInitScript((highestLevel) => {
    localStorage.setItem(
      "gameScores",
      JSON.stringify({
        highestLevelUnlocked: highestLevel,
        levels: {},
        allTimeBest: {
          score: 0,
          level: 0,
          accuracy: 0,
          wpm: 0,
          difficulty: "easy",
        },
        totalScore: 0,
      })
    );
  }, highestLevelUnlocked);
  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
};

test("Galactic Core can be selected when it is unlocked", async ({ page }) => {
  await openLevelSelection(page, 4);

  const coreInput = page.locator("#level-4");
  const coreCard = coreInput.locator("..");
  await expect(coreInput).toBeEnabled();
  await coreCard.click();

  await expect(coreInput).toBeChecked();
  await expect(coreCard).toHaveClass(/active/);
  await expect(coreCard).toContainText("Destination selected");
});

test("Galactic Core is visibly and functionally locked before level four is cleared", async ({
  page,
}) => {
  await openLevelSelection(page, 3);

  const coreInput = page.locator("#level-4");
  const coreCard = coreInput.locator("..");
  await expect(coreInput).toBeDisabled();
  await expect(coreCard).toHaveClass(/locked/);
  await expect(coreCard).toContainText("Locked · Clear prior sector");
  await expect(coreCard).toHaveCSS("cursor", "not-allowed");
  await expect(coreCard.locator(".level-container__status")).toHaveCSS(
    "color",
    "rgb(255, 211, 106)"
  );
  await coreCard.click({ force: true });
  await expect(coreInput).not.toBeChecked();
});
