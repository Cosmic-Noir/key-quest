import { calculateMissionGrade } from "./missionGrade";

const gradeCases: Array<[number, number, boolean, string]> = [
  [98, 12, true, "S"],
  [97, 8, true, "A"],
  [91, 20, false, "B"],
  [80, 3, true, "C"],
  [74, 30, true, "D"],
];

test.each(gradeCases)("grades accuracy %i with streak %i", (accuracy, streak, won, grade) => {
  expect(calculateMissionGrade(accuracy, streak, won)).toBe(grade);
});
