import levels, { Difficulty, getSurgePhase } from "./levels";
import DIFFICULTIES from "./difficulties";

const difficulties: Difficulty[] = ["easy", "medium", "hard"];

test("every level has a substantial non-repeating target bank", () => {
  levels.forEach((level) => {
    difficulties.forEach((difficulty) => {
      const words = level.words[difficulty];

      expect(words.length).toBeGreaterThanOrEqual(40);
      expect(new Set(words).size).toBe(words.length);
      if (level.surge) {
        const surgeWords = level.surge.words[difficulty];
        expect(new Set(surgeWords).size).toBe(surgeWords.length);
        expect(surgeWords.every((word) => !words.includes(word))).toBe(true);
      }
    });
  });
});

test("every level uses varied background decorations", () => {
  levels.forEach((level) => {
    expect(new Set(level.levelImages ?? []).size).toBeGreaterThan(1);
  });
});

test("every level has a distinct atmosphere theme", () => {
  expect(levels.map((level) => level.theme)).toEqual([
    "training",
    "asteroid",
    "nebula",
    "cipher",
    "core",
  ]);
});

test("mission durations grow after training and authored banks cover expected demand", () => {
  expect(levels.map((level) => level.durationSeconds)).toEqual([60, 70, 75, 80, 90]);

  levels.forEach((level) => {
    difficulties.forEach((difficulty) => {
      const standardSeconds =
        level.durationSeconds - (level.surge?.startsAtRemainingSeconds ?? 0);
      const expectedStandardWords =
        (standardSeconds * 1000 / DIFFICULTIES[difficulty].spawnInterval) * 0.5;
      expect(level.words[difficulty].length).toBeGreaterThan(expectedStandardWords);

      if (level.surge) {
        const expectedSurgeWords =
          (level.surge.startsAtRemainingSeconds * 1000 /
            (DIFFICULTIES[difficulty].spawnInterval *
              level.surge.spawnIntervalMultiplier[difficulty])) * 0.5;
        expect(level.surge.words[difficulty].length).toBeGreaterThan(expectedSurgeWords);
      }
    });
  });
});

test("the final two missions telegraph and activate their Core Surge", () => {
  expect(getSurgePhase(levels[2], 1)).toBe("standard");

  levels.slice(3).forEach((level) => {
    const surge = level.surge!;
    expect(getSurgePhase(level, surge.startsAtRemainingSeconds + surge.warningSeconds + 1)).toBe("standard");
    expect(getSurgePhase(level, surge.startsAtRemainingSeconds + surge.warningSeconds)).toBe("warning");
    expect(getSurgePhase(level, surge.startsAtRemainingSeconds)).toBe("active");
    expect(surge.scoreMultiplier).toBe(1.25);
    expect(surge.spawnIntervalMultiplier).toEqual({ easy: 0.85, medium: 0.9, hard: 0.92 });
  });
});

test.each([
  ["easy", 8],
  ["medium", 18],
  ["hard", 24],
] as const)("keeps %s targets within the intended readability length", (difficulty, maxLength) => {
  levels.forEach((level) => {
    const allWords = [
      ...level.words[difficulty],
      ...(level.surge?.words[difficulty] ?? []),
    ];
    expect(Math.max(...allWords.map((word) => word.length))).toBeLessThanOrEqual(maxLength);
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
