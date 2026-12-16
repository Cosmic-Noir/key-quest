import { expect, test } from "@playwright/test";

test("the final mission phase is telegraphed and visibly escalates", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem(
      "gameScores",
      JSON.stringify({
        highestLevelUnlocked: 4,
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
  });

  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByText("Interstellar Symbol Decryption", { exact: true }).click();
  await page.getByRole("button", { name: /start level/i }).click();
  await page.addStyleTag({
    content: ".word, .letter { animation-duration: 9999s !important; }",
  });

  await page.clock.runFor(3_000);
  await page.clock.runFor(55_000);
  await expect(page.locator(".surge-announcement--warning")).toContainText(
    "SURGE INCOMING"
  );
  await expect(page.locator(".timeMetric--warning")).toContainText(
    "Surge incoming"
  );

  await page.clock.runFor(5_000);
  await expect(page.locator(".gameArea")).toHaveClass(/core-surge/);
  await expect(page.locator(".surge-announcement--active")).toContainText(
    "1.25× score"
  );
  await expect(page.locator(".timeMetric--active")).toContainText(
    "Core Surge · 1.25×"
  );

  await page.clock.runFor(1_000);
  await expect(page.locator(".word").filter({ hasText: "surge!" }).first()).toBeVisible();
});
