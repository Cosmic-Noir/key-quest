export type MissionGrade = "S" | "A" | "B" | "C" | "D";

export const calculateMissionGrade = (
  accuracy: number,
  longestStreak: number,
  levelWon: boolean
): MissionGrade => {
  if (levelWon && accuracy >= 98 && longestStreak >= 12) return "S";
  if (levelWon && accuracy >= 94 && longestStreak >= 8) return "A";
  if (accuracy >= 88) return "B";
  if (accuracy >= 75) return "C";
  return "D";
};
