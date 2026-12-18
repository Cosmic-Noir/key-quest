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

test("themed targets start beyond their trail at the original scroll speed", async ({ page }) => {
  await seedPlayer(page, { difficulty: "medium", spawnInterval: 1000 });
  await page.goto("/");
  await page.addStyleTag({
    content: ".word, .letter { animation-play-state: paused !important; }",
  });

  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  const target = page.locator('[data-index="0"]');
  await expect(target).toBeAttached({ timeout: 10_000 });

  const geometry = await target.evaluate((element) => {
    const gameArea = document.querySelector(".gameArea")!.getBoundingClientRect();
    const targetBox = element.getBoundingClientRect();
    const effect = element.getAnimations()[0].effect as KeyframeEffect;
    const duration = Number(effect.getTiming().duration);

    return {
      bodyImage: getComputedStyle(element, "::after").backgroundImage,
      duration,
      frames: effect.getKeyframes().map((frame) => ({
        right: frame.right,
        translate: frame.translate,
      })),
      offscreenBy: targetBox.left - gameArea.right,
      originalSpeed: gameArea.width / 10_000,
      themedSpeed: (gameArea.width * 1.24) / duration,
      trailWidth: Number.parseFloat(getComputedStyle(element, "::before").width),
    };
  });

  expect(geometry.bodyImage).toMatch(/trainingTarget(?:Letter|Word)-[A-Z0-9]+\.png/);
  expect(geometry.offscreenBy).toBeGreaterThan(geometry.trailWidth);
  expect(geometry.duration).toBe(12_400);
  expect(geometry.themedSpeed).toBeCloseTo(geometry.originalSpeed, 5);
  expect(geometry.frames).toEqual([
    expect.objectContaining({ right: "-24%", translate: "100%" }),
    expect.objectContaining({ right: "100%", translate: "100%" }),
  ]);
});

test("training word carrier keeps its size and image when typing begins", async ({ page }) => {
  await seedPlayer(page, { difficulty: "medium", spawnInterval: 100_000 });
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  await page.goto("/");

  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  await expect(page.getByRole("heading", { name: /follow the flight keyboard/i })).toBeVisible({
    timeout: 15_000,
  });
  const target = page.locator(".word").first();
  const firstLetter = await target.locator(".isInWord").first().textContent();
  const before = await target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      bodyImage: getComputedStyle(element, "::after").backgroundImage,
      border: style.borderTopWidth,
      height: box.height,
      width: box.width,
    };
  });

  await page.keyboard.press(firstLetter!);
  await expect(target).toHaveClass(/active/);
  const after = await target.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      background: style.backgroundColor,
      bodyImage: getComputedStyle(element, "::after").backgroundImage,
      border: style.borderTopWidth,
      height: box.height,
      width: box.width,
    };
  });

  expect(before.width).toBeGreaterThanOrEqual(224);
  expect(after.width).toBeCloseTo(before.width, 5);
  expect(after.height).toBeCloseTo(before.height, 5);
  expect(after.bodyImage).toBe(before.bodyImage);
  expect(before.border).toBe("0px");
  expect(after.border).toBe("0px");
  expect(before.background).toBe("rgba(0, 0, 0, 0)");
  expect(after.background).toBe("rgba(0, 0, 0, 0)");
});

for (const levelName of [
  "Interstellar Symbol Decryption",
  "Galactic Core",
]) {
  test(`${levelName} long word carrier starts wide and stays stable when activated`, async ({ page }) => {
    await seedPlayer(page, {
      highestLevelUnlocked: 4,
      difficulty: "hard",
      spawnInterval: 100_000,
    });
    await page.addInitScript(() => {
      Math.random = () => 0.99;
    });
    await page.goto("/");

    await page.getByRole("button", { name: /begin mission/i }).click();
    await page.getByRole("button", { name: /next/i }).click();
    await page.getByText(levelName, { exact: true }).click();
    await page.getByRole("button", { name: /start level/i }).click();

    const target = page.locator(".word").first();
    await target.waitFor({ state: "attached", timeout: 10_000 });
    await page.waitForFunction(() => {
      const target = document.querySelector(".word");
      const area = document.querySelector(".gameArea");
      if (!target || !area) return false;
      const targetBox = target.getBoundingClientRect();
      const areaBox = area.getBoundingClientRect();
      return targetBox.left >= areaBox.left && targetBox.right <= areaBox.right;
    });
    await page.addStyleTag({
      content: ".word, .letter { animation-play-state: paused !important; }",
    });

    const measure = () =>
      target.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          bodyWidth: Number.parseFloat(
            getComputedStyle(element, "::after").width
          ),
          paddingLeft: Number.parseFloat(style.paddingLeft),
          width: box.width,
        };
      });
    const before = await measure();
    const firstLetter = await target.locator(".isInWord").first().textContent();
    await page.keyboard.press(firstLetter!);
    await expect(target).toHaveClass(/active/);
    const after = await measure();

    expect(before.paddingLeft).toBeGreaterThanOrEqual(50);
    expect(before.bodyWidth).toBeCloseTo(before.width, 1);
    expect(after.width).toBeCloseTo(before.width, 5);
    expect(after.bodyWidth).toBeCloseTo(before.bodyWidth, 1);
  });
}

for (const level of [
  { name: "Training Station", theme: "training", asset: "trainingTarget" },
  { name: "Nebula of Numbers", theme: "nebula", asset: "nebulaTarget" },
  { name: "Interstellar Symbol Decryption", theme: "cipher", asset: "cipherTarget" },
  { name: "Galactic Core", theme: "core", asset: "coreTarget" },
]) {
  test(`${level.name} targets use their own body and animated trail`, async ({ page }) => {
    await seedPlayer(page, {
      highestLevelUnlocked: 4,
      difficulty: "medium",
      spawnInterval: 1000,
    });
    await page.goto("/");

    await page.getByRole("button", { name: /begin mission/i }).click();
    await page.getByRole("button", { name: /next/i }).click();
    if (level.theme !== "training") {
      await page.getByText(level.name, { exact: true }).click();
    }
    await page.getByRole("button", { name: /start level/i }).click();

    const target = page.locator('[data-index="0"]');
    await expect(target).toBeAttached({ timeout: 10_000 });

    const targetStyle = await target.evaluate((element) => ({
      bodyImage: getComputedStyle(element, "::after").backgroundImage,
      trailAnimation: getComputedStyle(element, "::before").animationName,
    }));
    await page.waitForTimeout(100);
    const settledBodyImage = await target.evaluate(
      (element) => getComputedStyle(element, "::after").backgroundImage
    );

    expect(targetStyle.bodyImage).toContain(level.asset);
    expect(settledBodyImage).toBe(targetStyle.bodyImage);
    expect(targetStyle.trailAnimation).not.toBe("none");
  });
}

test("active Nebula words keep typed and highlighted letters readable", async ({ page }) => {
  await seedPlayer(page, {
    highestLevelUnlocked: 4,
    difficulty: "medium",
    spawnInterval: 100_000,
  });
  await page.addInitScript(() => {
    Math.random = () => 0.99;
  });
  await page.goto("/");

  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByText("Nebula of Numbers", { exact: true }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  const target = page.locator(".word").first();
  await target.waitFor({ state: "attached", timeout: 10_000 });
  await page.waitForFunction(() => {
    const target = document.querySelector(".word");
    const area = document.querySelector(".gameArea");
    if (!target || !area) return false;
    return target.getBoundingClientRect().left < area.getBoundingClientRect().right;
  });
  const firstLetter = await target.locator(".isInWord").first().textContent();
  await page.keyboard.press(firstLetter!);
  await expect(target).toHaveClass(/active/);

  const contrast = await target.evaluate((element) => {
    const typed = getComputedStyle(element.querySelector(".typedInWord")!);
    const highlighted = getComputedStyle(element.querySelector(".highlighted")!);
    return {
      highlightedBackground: highlighted.backgroundColor,
      highlightedColor: highlighted.color,
      highlightedOpacity: highlighted.opacity,
      typedColor: typed.color,
      typedOpacity: typed.opacity,
    };
  });

  expect(contrast).toEqual({
    highlightedBackground: "rgb(255, 230, 109)",
    highlightedColor: "rgb(8, 34, 58)",
    highlightedOpacity: "1",
    typedColor: "rgb(16, 40, 61)",
    typedOpacity: "0.82",
  });
});

test("a barrier impact damages health, flashes red, plays audio, and fizzles the target", async ({ page }) => {
  await seedPlayer(page, {
    highestLevelUnlocked: 4,
    difficulty: "medium",
    spawnInterval: 100_000,
  });
  await page.addInitScript(() => {
    Math.random = () => 0.99;
    const testWindow = window as Window & { __playedAudio: string[] };
    testWindow.__playedAudio = [];
    HTMLMediaElement.prototype.play = function () {
      testWindow.__playedAudio.push(this.currentSrc || this.src);
      return Promise.resolve();
    };
  });
  await page.goto("/");
  await page.addStyleTag({
    content: ".word, .letter { animation-duration: 2s !important; }",
  });

  await page.getByRole("button", { name: /begin mission/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await page.getByText("Nebula of Numbers", { exact: true }).click();
  await page.getByRole("button", { name: /start level/i }).click();

  const gameArea = page.locator(".gameArea");
  const target = page.locator(".word").first();
  await target.waitFor({ state: "attached", timeout: 10_000 });
  await expect(gameArea).toHaveClass(/collision-damage/, { timeout: 10_000 });
  await expect(target).toHaveClass(/fizzle/);
  await expect(page.getByText("95%", { exact: true })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() =>
        (window as Window & { __playedAudio: string[] }).__playedAudio.some(
          (source) => source.includes("fizzle")
        )
      )
    )
    .toBe(true);
  await expect
    .poll(() =>
      gameArea.evaluate(
        (element) => getComputedStyle(element, "::before").backgroundColor
      )
    )
    .toBe("rgb(255, 63, 82)");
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
