import DIFFICULTIES from "./difficulties";
import { migrateDefaultGameSettings, GameSettings } from "hooks/useGameSettings";

test.each([
  ["easy", 12, 1000],
  ["medium", 10, 750],
  ["hard", 7, 450],
])("keeps %s in the intended target-density band", (difficulty, scrollSpeed, spawnInterval) => {
  const settings = DIFFICULTIES[difficulty];
  expect(settings).toMatchObject({ scrollSpeed, spawnInterval });
  expect((scrollSpeed * 1000) / spawnInterval).toBeGreaterThanOrEqual(12);
  expect((scrollSpeed * 1000) / spawnInterval).toBeLessThanOrEqual(16);
});

test("migrates untouched legacy presets without replacing custom settings", () => {
  const legacyMedium = {
    ...DIFFICULTIES.medium,
    spawnInterval: 1000,
    scrollSpeed: 8,
  } as GameSettings;
  const customized = { ...legacyMedium, spawnInterval: 850 };

  expect(migrateDefaultGameSettings(legacyMedium)).toMatchObject({
    spawnInterval: 750,
    scrollSpeed: 10,
  });
  expect(migrateDefaultGameSettings(customized)).toBe(customized);
});
