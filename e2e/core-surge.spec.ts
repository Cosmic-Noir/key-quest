import { expect, test } from "@playwright/test";

test("the final mission phase is telegraphed and visibly escalates", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1200, height: 743 });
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
    localStorage.setItem(
      "gameSettings",
      JSON.stringify({
        difficulty: "easy",
        autoSpawnEnabled: false,
        spawnInterval: 10_000,
        scrollSpeed: 11,
        description: "Browser-test pacing",
      })
    );
  });

  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByText("Interstellar Symbol Decryption", { exact: true }).click();
  await page.getByRole("button", { name: /start level/i }).click();
  await page.clock.runFor(3_000);
  await page.clock.runFor(55_000);
  await expect(page.locator(".surge-announcement--warning")).toContainText(
    "SURGE INCOMING"
  );
  await expect(page.locator(".timeMetric--warning")).toContainText(
    "Surge incoming"
  );
  const keyboardBeforeSurge = await page
    .locator(".react-simple-keyboard")
    .boundingBox();
  expect(keyboardBeforeSurge).not.toBeNull();

  await page.clock.runFor(5_000);
  await expect(page.locator(".gameArea")).toHaveClass(/core-surge/);
  await expect(page.locator(".surge-announcement--active")).toContainText(
    "1.25× score"
  );
  await expect(page.locator(".timeMetric--active")).toContainText(
    "Core Surge · 1.25×"
  );
  const keyboardDuringSurge = await page
    .locator(".react-simple-keyboard")
    .boundingBox();
  expect(keyboardDuringSurge).not.toBeNull();
  expect(keyboardDuringSurge!.y).toBeCloseTo(keyboardBeforeSurge!.y, 1);
  expect(keyboardDuringSurge!.y + keyboardDuringSurge!.height).toBeCloseTo(
    723,
    1
  );

  const surgeStyles = await page.locator(".surge-ambience--active").evaluate(
    (element) => ({
      pointerEvents: getComputedStyle(element).pointerEvents,
      position: getComputedStyle(element).position,
    })
  );
  expect(surgeStyles).toEqual({ pointerEvents: "none", position: "fixed" });
});
