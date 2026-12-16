import { fireEvent, render, screen } from "@testing-library/react";

import LevelSelection from "./LevelSelection";

let mockHighestLevelUnlocked = 0;

jest.mock("hooks/useScoreTracking", () => ({
  useScoreTracking: () => ({
    gameScores: {
      highestLevelUnlocked: mockHighestLevelUnlocked,
      levels: {},
      allTimeBest: {},
      totalScore: 0,
    },
    isScoresLoading: false,
  }),
}));

beforeEach(() => {
  mockHighestLevelUnlocked = 0;
});

test("shows campaign locks for a new player", () => {
  render(
    <LevelSelection
      selectedLevel={0}
      handleLevelChange={jest.fn()}
      handleStartLevel={jest.fn()}
    />
  );

  const radios = screen.getAllByRole("radio");
  expect(radios).toHaveLength(5);
  expect(radios[0]).toBeEnabled();
  radios.slice(1).forEach((radio) => expect(radio).toBeDisabled());
  expect(screen.getAllByText("Locked · Clear prior sector")).toHaveLength(4);
});

test("selects an unlocked destination and starts it", () => {
  mockHighestLevelUnlocked = 4;
  const handleLevelChange = jest.fn();
  const handleStartLevel = jest.fn();
  render(
    <LevelSelection
      selectedLevel={0}
      handleLevelChange={handleLevelChange}
      handleStartLevel={handleStartLevel}
    />
  );

  fireEvent.click(screen.getByText("Galactic Core"));
  expect(handleLevelChange).toHaveBeenCalledWith(4);
  fireEvent.click(screen.getByRole("button", { name: /start level/i }));
  expect(handleStartLevel).toHaveBeenCalledTimes(1);
});
