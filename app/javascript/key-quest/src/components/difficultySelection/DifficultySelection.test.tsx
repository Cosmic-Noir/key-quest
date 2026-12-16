import { fireEvent, render, screen } from "@testing-library/react";

import DIFFICULTIES from "difficulties";
import DifficultySelection from "./DifficultySelection";

const mockUpdateGameSettings = jest.fn();

jest.mock("hooks/useGameSettings", () => ({
  useGameSettings: () => ({
    gameSettings: {
      difficulty: "easy",
      autoSpawnEnabled: false,
      spawnInterval: 1000,
      scrollSpeed: 12,
      description: "Easy mission",
    },
    updateGameSettings: mockUpdateGameSettings,
  }),
}));

test("applies a rank preset and continues", () => {
  const handleNext = jest.fn();
  render(<DifficultySelection handleNext={handleNext} buttonText="Next" />);

  expect(screen.getByRole("radio", { name: /space cadet/i })).toBeChecked();
  fireEvent.click(screen.getByText("Space Voyager").closest(".difficulty-container")!);
  expect(mockUpdateGameSettings).toHaveBeenCalledWith(DIFFICULTIES.hard);

  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(handleNext).toHaveBeenCalledTimes(1);
});
