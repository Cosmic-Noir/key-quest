import { act, fireEvent, render } from "@testing-library/react";

import GameArea from "./GameArea";

jest.mock("hooks/useGameSettings", () => ({
  useGameSettings: () => ({
    gameSettings: {
      difficulty: "medium",
      autoSpawnEnabled: false,
      spawnInterval: 1000,
      scrollSpeed: 8,
    },
  }),
}));

jest.mock("hooks/useSoundSettings", () => ({
  useSoundSettings: () => ({
    soundSettings: { isFxSoundOn: false, fxVolume: 0.5 },
  }),
}));

jest.mock("components/imageGallery", () => ({ ImageGallery: () => null }));
jest.mock("components/visualKeyboard", () => ({ VisualKeyboard: () => null }));
jest.mock("sounds/index", () => ({ dingSound: jest.fn(), fizzleSound: jest.fn() }));

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("releases an active word when it collides so another word can be selected", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);

  let hasCollided = false;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const left = this.classList.contains("gameArea") ? 0 : hasCollided ? 10 : 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });

  render(
    <GameArea
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      selectedLevel={0}
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  expect(document.querySelector(".word")).toHaveTextContent("Cadet");
  fireEvent.keyDown(window, { key: "C" });
  expect(document.querySelector(".word")).toHaveClass("active");

  hasCollided = true;
  act(() => jest.advanceTimersByTime(100));
  expect(document.querySelector(".word")).not.toHaveClass("active");

  act(() => jest.advanceTimersByTime(500));
  hasCollided = false;
  act(() => jest.advanceTimersByTime(400));

  expect(document.querySelector(".word")).toHaveTextContent("Report");
  fireEvent.keyDown(window, { key: "R" });
  expect(document.querySelector(".word")).toHaveClass("active");
});
