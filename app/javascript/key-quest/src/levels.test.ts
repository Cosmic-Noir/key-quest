import levels, { Difficulty } from "./levels";

const difficulties: Difficulty[] = ["easy", "medium", "hard"];

test("every level has a substantial non-repeating target bank", () => {
  levels.forEach((level) => {
    difficulties.forEach((difficulty) => {
      const words = level.words[difficulty];
      const expectedSize = difficulty === "easy" ? 24 : difficulty === "medium" ? 30 : 36;

      expect(words).toHaveLength(expectedSize);
      expect(new Set(words).size).toBe(words.length);
    });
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
