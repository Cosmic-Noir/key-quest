import { fireEvent, render, screen } from "@testing-library/react";

import Level from "./Level";

const level = { name: "Galactic Core", img: "core.png" };

test("selects an unlocked level through its radio card", () => {
  const handleLevelChange = jest.fn();
  const { rerender } = render(
    <Level
      level={level}
      index={4}
      selectedLevel={0}
      handleLevelChange={handleLevelChange}
      locked={false}
    />
  );

  const radio = screen.getByRole("radio", { name: /galactic core/i });
  fireEvent.click(screen.getByText("Galactic Core"));
  expect(handleLevelChange).toHaveBeenCalledWith(4);

  rerender(
    <Level
      level={level}
      index={4}
      selectedLevel={4}
      handleLevelChange={handleLevelChange}
      locked={false}
    />
  );
  expect(radio).toBeChecked();
  expect(screen.getByText("Destination selected")).toBeInTheDocument();
});

test("explains and blocks a locked level", () => {
  const handleLevelChange = jest.fn();
  render(
    <Level
      level={level}
      index={4}
      selectedLevel={0}
      handleLevelChange={handleLevelChange}
      locked
    />
  );

  expect(screen.getByRole("radio", { name: /galactic core/i })).toBeDisabled();
  expect(screen.getByText("Locked · Clear prior sector")).toBeInTheDocument();
  fireEvent.click(screen.getByText("Galactic Core"));
  expect(handleLevelChange).not.toHaveBeenCalled();
});
