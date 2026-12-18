import { render, screen } from "@testing-library/react";

import HealthAndScore from "./HealthAndScore";

test("shows stored pulse shots and the Enter control", () => {
  render(
    <HealthAndScore
      combo={0}
      health={100}
      isOverdrive={false}
      pulseCharges={2}
      powerUpMessage=""
      reactorCharge={0}
      score={0}
      shieldBuffer={0}
      time={60}
      totalTime={60}
      surgePhase="standard"
    />
  );

  expect(
    screen.getByLabelText("2 stored pulse shots. Press Enter to deploy.")
  ).toHaveTextContent("PULSE bomb×2Enter");
});
