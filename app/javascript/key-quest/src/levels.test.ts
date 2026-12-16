import levels, { Difficulty } from "./levels";
import DIFFICULTIES from "./difficulties";

const difficulties: Difficulty[] = ["easy", "medium", "hard"];
const expectedBankSizes: Record<Difficulty, number> = {
  easy: 40,
  medium: 50,
  hard: 72,
};

test("every level has a substantial non-repeating target bank", () => {
  levels.forEach((level) => {
    difficulties.forEach((difficulty) => {
      const words = level.words[difficulty];
      const expectedSize = expectedBankSizes[difficulty];

      expect(words).toHaveLength(expectedSize);
      expect(new Set(words).size).toBe(words.length);
    });
  });
});

test("authored banks outlast expected word demand in a sixty-second round", () => {
  difficulties.forEach((difficulty) => {
    const totalSpawns = 60_000 / DIFFICULTIES[difficulty].spawnInterval;
    const expectedWordSpawns = totalSpawns * 0.5;

    expect(expectedBankSizes[difficulty]).toBeGreaterThan(expectedWordSpawns);
  });
});

test.each([
  ["easy", 8],
  ["medium", 18],
  ["hard", 24],
] as const)("keeps %s targets within the intended readability length", (difficulty, maxLength) => {
  levels.forEach((level) => {
    expect(Math.max(...level.words[difficulty].map((word) => word.length))).toBeLessThanOrEqual(maxLength);
  });
});

test("number targets stay proportional to their difficulty", () => {
  const numberWords = levels[2].words;

  expect(Math.max(...numberWords.easy.map((word) => word.length))).toBeLessThanOrEqual(3);
  expect(Math.max(...numberWords.medium.map((word) => word.length))).toBeLessThanOrEqual(4);
  expect(Math.max(...numberWords.hard.map((word) => word.length))).toBeLessThanOrEqual(6);
  difficulties.forEach((difficulty) => {
    expect(numberWords[difficulty].every((word) => /^\d+$/.test(word))).toBe(true);
  });
});

test("character practice includes every keyboard letter and symbol", () => {
  expect(levels[0].letters).toEqual(expect.arrayContaining("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")));
  expect(levels[3].letters).toEqual(expect.arrayContaining(["\\", "|"]));
});
