import { expect, Page, test } from "@playwright/test";

type PlayerState = {
  highestLevelUnlocked?: number;
  difficulty?: "easy" | "medium" | "hard";
  spawnInterval?: number;
};

const seedPlayer = async (page: Page, state: PlayerState = {}) => {
  await page.addInitScript(({ highestLevelUnlocked, difficulty, spawnInterval }) => {
    localStorage.clear();
    if (highestLevelUnlocked !== undefined) {
      localStorage.setItem(
        "gameScores",
        JSON.stringify({
          highestLevelUnlocked,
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
    }
    if (difficulty) {
      const settings = {
        easy: {
          difficulty: "easy",
          autoSpawnEnabled: false,
          spawnInterval: 1000,
          scrollSpeed: 12,
          description: "Easy mission",
        },
        medium: {
          difficulty: "medium",
          autoSpawnEnabled: true,
          spawnInterval: 750,
          scrollSpeed: 10,
          description: "Medium mission",
        },
        hard: {
          difficulty: "hard",
          autoSpawnEnabled: true,
          spawnInterval: 450,
          scrollSpeed: 7,
          description: "Hard mission",
        },
      };
      localStorage.setItem(
        "gameSettings",
        JSON.stringify({
          ...settings[difficulty],
          ...(spawnInterval === undefined ? {} : { spawnInterval }),
        })
      );
    }
  }, state);
};

test("a new player chooses a rank and launches Training Station", async ({ page }) => {
  await seedPlayer(page);
  await page.goto("/");

  await expect(page.getByRole("button", { name: /begin mission/i })).toBeVisible();
  await page.getByRole("button", { name: /begin mission/i }).click();
  await expect(page.getByRole("heading", { name: /choose your rank/i })).toBeVisible();

  await page.getByText("Space Voyager", { exact: true }).click();
  await expect(page.locator("#hard")).toBeChecked();
  await expect(page.getByText("×2")).toBeVisible();
  await expect
    .poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("gameSettings")!).difficulty))
    .toBe("hard");

  await page.getByRole("button", { name: /next/i }).click();
  await expect(page.getByRole("heading", { name: /select your destination/i })).toBeVisible();
  await expect(page.locator("#level-0")).toBeChecked();
  await expect(page.locator("input[name=level]:disabled")).toHaveCount(4);

  await page.getByRole("button", { name: /start level/i }).click();
  await expect(page.locator(".mission-theme")).toHaveAttribute(
    "data-level-theme",
    "training"
  );
  await expect(page.locator(".mission-entry")).toContainText(
    /Sector 1 · Inbound\s*Training Station/
  );
  await expect(page.getByRole("progressbar", { name: /force field/i })).toBeVisible();
  await expect(page.getByText("01:00", { exact: true })).toBeVisible();
});

test("targets start beyond the right edge at the original scroll speed", async ({ page }) => {
  await seedPlayer(page, { difficulty: "medium", spawnInterval: 1000 });
  await page.goto("/");
  await page.addStyleTag({
    content: ".word, .letter { animation-play-state: paused !important; }",
  });

  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  const gameArea = page.locator(".gameArea");
  const target = page.locator('[data-index="0"]');
  await expect(target).toBeAttached({ timeout: 10_000 });

  const [gameAreaBox, targetBox, motion] = await Promise.all([
    gameArea.boundingBox(),
    target.boundingBox(),
    target.evaluate((element) => {
      const effect = element.getAnimations()[0]?.effect as KeyframeEffect;
      return {
        duration: effect?.getTiming().duration,
        frames: effect?.getKeyframes().map((frame) => ({
          right: frame.right,
          translate: frame.translate,
        })),
      };
    }),
  ]);

  expect(gameAreaBox).not.toBeNull();
  expect(targetBox).not.toBeNull();
  expect(Math.abs(targetBox!.x - (gameAreaBox!.x + gameAreaBox!.width))).toBeLessThan(2);
  expect(motion.duration).toBe(10_000);
  expect(motion.frames).toEqual([
    expect.objectContaining({ right: "0px", translate: "100%" }),
    expect.objectContaining({ right: "100%", translate: "100%" }),
  ]);
});

test("comet targets start beyond their trail at the original scroll speed", async ({ page }) => {
  await seedPlayer(page, {
    highestLevelUnlocked: 2,
    difficulty: "medium",
    spawnInterval: 1000,
  });
  await page.goto("/");
  await page.addStyleTag({
    content: ".word, .letter { animation-play-state: paused !important; }",
  });

  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByText("Lexicon Asteroid Belt", { exact: true }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  const target = page.locator('[data-index="0"]');
  await expect(target).toBeAttached({ timeout: 10_000 });

  const geometry = await target.evaluate((element) => {
    const gameArea = document.querySelector(".gameArea")!.getBoundingClientRect();
    const targetBox = element.getBoundingClientRect();
    const effect = element.getAnimations()[0].effect as KeyframeEffect;
    const duration = Number(effect.getTiming().duration);

    return {
      duration,
      frames: effect.getKeyframes().map((frame) => ({
        right: frame.right,
        translate: frame.translate,
      })),
      offscreenBy: targetBox.left - gameArea.right,
      originalSpeed: gameArea.width / 10_000,
      cometSpeed: (gameArea.width * 1.24) / duration,
      trailWidth: Number.parseFloat(getComputedStyle(element, "::before").width),
    };
  });

  expect(geometry.offscreenBy).toBeGreaterThan(geometry.trailWidth);
  expect(geometry.duration).toBe(12_400);
  expect(geometry.cometSpeed).toBeCloseTo(geometry.originalSpeed, 5);
  expect(geometry.frames).toEqual([
    expect.objectContaining({ right: "-24%", translate: "100%" }),
    expect.objectContaining({ right: "100%", translate: "100%" }),
  ]);
});

test("a returning player launches Galactic Core and can pause and resume", async ({ page }) => {
  await seedPlayer(page, { highestLevelUnlocked: 4, difficulty: "medium" });
  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await expect(page.locator("#medium")).toBeChecked();
  await page.getByRole("button", { name: /next/i }).click();

  await page.getByText("Galactic Core", { exact: true }).click();
  await expect(page.locator("#level-4")).toBeChecked();
  await expect(page.getByText("Destination selected")).toBeVisible();
  await page.getByRole("button", { name: /start level/i }).click();
  await expect(page.locator(".mission-theme")).toHaveAttribute(
    "data-level-theme",
    "core"
  );
  await expect(page.locator(".mission-entry")).toContainText(
    /Sector 5 · Inbound\s*Galactic Core/
  );
  await expect(page.getByText("01:30", { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: /mission paused/i })).toBeVisible();
  await page.getByRole("button", { name: /resume mission/i }).click();
  await expect(page.getByRole("heading", { name: /mission paused/i })).toBeHidden();
  await expect(page.getByRole("progressbar", { name: /force field/i })).toBeVisible();
});

test("completing a mission unlocks the next sector", async ({ page }) => {
  await page.clock.install();
  await seedPlayer(page, { difficulty: "easy", spawnInterval: 100_000 });
  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  await page.clock.runFor(64_000);
  await expect(page.getByText("Mission complete", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /sector secured/i })).toBeVisible();
  await page.getByRole("button", { name: /select another level/i }).click();

  await expect(page.locator("#level-1")).toBeEnabled();
  await expect(page.getByText("Sector 2", { exact: true })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem("gameScores")!).highestLevelUnlocked)
    )
    .toBe(1);
});

test("a completed mission can be replayed immediately", async ({ page }) => {
  await page.clock.install();
  await seedPlayer(page, { difficulty: "easy", spawnInterval: 100_000 });
  await page.goto("/");
  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  await page.clock.runFor(64_000);
  await expect(page.getByRole("heading", { name: /sector secured/i })).toBeVisible();
  await page.getByRole("button", { name: /replay level/i }).click();

  await expect(page.getByRole("heading", { name: /sector secured/i })).toBeHidden();
  await expect(page.locator(".mission-entry")).toContainText("Training Station");
  await expect(page.getByText("01:00", { exact: true })).toBeVisible();
});
