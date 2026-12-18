import { fireEvent, render, screen } from "@testing-library/react";

import ScoreCard from "./ScoreCard";

const defaultProps = {
  accuracy: 97,
  handleLevelSelection: jest.fn(),
  handleReplayLevel: jest.fn(),
  levelImage: "level.png",
  levelName: "Galactic Core",
  levelScore: 2272,
  longestStreak: 14,
  missionGrade: "S" as const,
  newAllTimeBest: false,
  newHighScore: false,
  totalScore: 6248,
  wpm: 41,
};

test("shows a themed success summary and returns to level selection", () => {
  render(<ScoreCard {...defaultProps} levelWon />);

  expect(screen.getByText("Mission complete")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Sector secured" })).toBeInTheDocument();
  expect(screen.getByText("Galactic Core")).toBeInTheDocument();
  expect(screen.getByText("Mission grade")).toBeInTheDocument();
  expect(screen.getByText("14×")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: /replay level/i }));
  expect(defaultProps.handleReplayLevel).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole("button", { name: /select another level/i }));
  expect(defaultProps.handleLevelSelection).toHaveBeenCalledTimes(1);
});

test("shows the failure treatment", () => {
  render(<ScoreCard {...defaultProps} levelWon={false} />);

  expect(screen.getByText("Mission interrupted")).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Force field collapsed" })).toBeInTheDocument();
  expect(document.querySelector(".score-card--failure")).toBeInTheDocument();
});
