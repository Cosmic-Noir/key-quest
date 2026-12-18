import { act, fireEvent, render, screen } from "@testing-library/react";

import GameArea from "./GameArea";
import {
  fizzleSound,
  freezeSound,
  mistypeSound,
  pulseSound,
  surgeSound,
  thawSound,
} from "sounds/index";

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
    soundSettings: { isFxSoundOn: true, fxVolume: 0.5 },
  }),
}));

jest.mock("components/imageGallery", () => ({ ImageGallery: () => null }));
jest.mock("components/visualKeyboard", () => ({
  VisualKeyboard: ({ nextKey }: { nextKey: string }) => (
    <div data-testid="visual-keyboard">{nextKey}</div>
  ),
}));
jest.mock("sounds/index", () => ({
  dingSound: jest.fn(),
  fizzleSound: jest.fn(),
  freezeSound: jest.fn(),
  mistypeSound: jest.fn(),
  pulseSound: jest.fn(),
  surgeIncomingSound: jest.fn(),
  surgeSound: jest.fn(),
  thawSound: jest.fn(),
}));

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

test("guides Training Station through the first target and first power-up", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });
  const onTutorialPauseChange = jest.fn();
  const onTutorialSafetyFocusChange = jest.fn();

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
      tutorialEnabled
      onTutorialPauseChange={onTutorialPauseChange}
      onTutorialSafetyFocusChange={onTutorialSafetyFocusChange}
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  expect(screen.getByRole("dialog")).toHaveTextContent("Follow the flight keyboard");
  expect(screen.getByTestId("visual-keyboard")).toHaveTextContent("C");
  expect(document.querySelector(".word")).toHaveClass("tutorial-focus", "paused");
  expect(onTutorialPauseChange).toHaveBeenLastCalledWith(true);

  fireEvent.keyDown(window, { key: "C" });
  expect(screen.getByRole("dialog")).toHaveTextContent("Stay with the word");
  expect(screen.getByTestId("visual-keyboard")).toHaveTextContent("a");

  "adet".split("").forEach((key) => fireEvent.keyDown(window, { key }));
  expect(screen.getByRole("dialog")).toHaveTextContent("Keep the astronaut safe");
  expect(screen.queryByText("SHIELD")).not.toBeInTheDocument();
  expect(onTutorialSafetyFocusChange).toHaveBeenLastCalledWith(true);
  fireEvent.keyDown(window, { key: "Enter" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(onTutorialSafetyFocusChange).toHaveBeenLastCalledWith(false);

  act(() => jest.advanceTimersByTime(4000));
  expect(screen.getByRole("dialog")).toHaveTextContent("SHIELD signal detected");
  expect(document.querySelector(".power-up--shield")).toHaveClass("tutorial-focus", "paused");
  expect(screen.queryByRole("button", { name: "Skip tutorial" })).not.toBeInTheDocument();
  fireEvent.keyDown(window, { key: "Enter" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(onTutorialPauseChange).toHaveBeenLastCalledWith(false);

  act(() => jest.advanceTimersByTime(5000));
  expect(screen.getByRole("dialog")).toHaveTextContent("FREEZE signal detected");
  expect(screen.getByRole("dialog")).toHaveTextContent("FREEZE stops every moving threat for four seconds.");
  expect(screen.getByRole("dialog")).not.toHaveTextContent("Power-ups are activated");
  fireEvent.keyDown(window, { key: "Enter" });

  act(() => jest.advanceTimersByTime(5000));
  expect(screen.getByRole("dialog")).toHaveTextContent("PULSE bomb detected");
  expect(screen.getByRole("dialog")).toHaveTextContent("PULSE collects a pulse bomb");
  expect(screen.getByRole("dialog")).toHaveTextContent("overwhelming threats");
  expect(screen.getByRole("dialog")).not.toHaveTextContent("Power-ups are activated");
  fireEvent.keyDown(window, { key: "Enter" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  [
    "Report", "Locker", "Helmet", "Gloves", "Console", "Systems", "Online",
    "Radar", "Calibrate", "Keyboard", "Practice", "Targets", "Approach", "Engines",
  ].forEach(
    (word) => word.split("").forEach((key) => fireEvent.keyDown(window, { key }))
  );
  expect(screen.getByRole("dialog")).toHaveTextContent("PULSE bomb ready");
  expect(screen.getByRole("dialog")).toHaveTextContent("Press Enter to close this lesson");
  expect(document.querySelector(".gameArea")).toHaveClass("frozen");
  expect(onTutorialSafetyFocusChange).toHaveBeenLastCalledWith(true);

  act(() => jest.advanceTimersByTime(5000));
  expect(document.querySelector(".gameArea")).toHaveClass("frozen");
  expect(thawSound).not.toHaveBeenCalled();

  fireEvent.keyDown(window, { key: "Enter" });
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(pulseSound).not.toHaveBeenCalled();
  expect(document.querySelector(".pulse-wave")).not.toBeInTheDocument();
  expect(onTutorialSafetyFocusChange).toHaveBeenLastCalledWith(false);

  fireEvent.keyDown(window, { key: "Enter" });
  expect(pulseSound).toHaveBeenCalledWith(0.5);
  expect(document.querySelector(".pulse-wave")).toBeInTheDocument();

  act(() => jest.advanceTimersByTime(3999));
  expect(document.querySelector(".gameArea")).toHaveClass("frozen");
  expect(thawSound).not.toHaveBeenCalled();
  act(() => jest.advanceTimersByTime(1));
  expect(document.querySelector(".gameArea")).not.toHaveClass("frozen");
  expect(thawSound).toHaveBeenCalledWith(0.5);
});

test("offers Skip tutorial only on the opening lesson", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    return { left: 100, right: 120, top: 0, bottom: 20, width: 20, height: 20, x: 100, y: 0, toJSON: () => ({}) };
  });

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
      tutorialEnabled
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  fireEvent.click(screen.getByRole("button", { name: "Skip tutorial" }));
  act(() => jest.advanceTimersByTime(10000));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("waits for the complete opening tutorial word before pausing", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  let targetLeft = 999;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    return { left: targetLeft, right: targetLeft + 100, top: 0, bottom: 20, width: 100, height: 20, x: targetLeft, y: 0, toJSON: () => ({}) };
  });

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
      tutorialEnabled
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  expect(document.querySelector(".word")).toHaveTextContent("Cadet");
  expect(screen.getByTestId("visual-keyboard")).toBeEmptyDOMElement();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  targetLeft = 900;
  act(() => jest.advanceTimersByTime(16));
  expect(screen.getByRole("dialog")).toHaveTextContent("Follow the flight keyboard");
  expect(screen.getByTestId("visual-keyboard")).toHaveTextContent("C");
  expect(document.querySelector(".word")).toHaveClass("tutorial-focus", "paused");
});

test("unlocks a target only after its first edge enters the playfield", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  let targetLeft = 1000;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    return { left: targetLeft, right: targetLeft + 100, top: 0, bottom: 20, width: 100, height: 20, x: targetLeft, y: 0, toJSON: () => ({}) };
  });
  const onTotalKeystrokesChange = jest.fn();
  const onCorrectKeystrokesChange = jest.fn();

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={onTotalKeystrokesChange}
      onCorrectKeystrokesChange={onCorrectKeystrokesChange}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  const word = document.querySelector(".word");
  expect(word).toHaveTextContent("Cadet");
  expect(screen.getByTestId("visual-keyboard")).toBeEmptyDOMElement();

  fireEvent.keyDown(window, { key: "C" });
  expect(word).not.toHaveClass("active");
  expect(onTotalKeystrokesChange).toHaveBeenCalledTimes(1);
  expect(onCorrectKeystrokesChange).not.toHaveBeenCalled();

  targetLeft = 999;
  act(() => jest.advanceTimersByTime(16));
  expect(screen.getByTestId("visual-keyboard")).toHaveTextContent("C");

  fireEvent.keyDown(window, { key: "C" });
  expect(word).toHaveClass("active");
  expect(onTotalKeystrokesChange).toHaveBeenCalledTimes(2);
  expect(onCorrectKeystrokesChange).toHaveBeenCalledTimes(1);
});

test("releases an active word when it collides so another word can be selected", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);

  let hasCollided = false;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = hasCollided ? 10 : 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });

  const setHealth = jest.fn();
  render(
    <GameArea
      health={80}
      isPaused={false}
      setHealth={setHealth}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  expect(document.querySelector(".word")).toHaveTextContent("Cadet");
  fireEvent.keyDown(window, { key: "C" });
  expect(document.querySelector(".word")).toHaveClass("active");

  hasCollided = true;
  act(() => jest.advanceTimersByTime(100));
  expect(document.querySelector(".word")).not.toHaveClass("active");
  expect(document.querySelector(".word")).toHaveClass("fizzle");
  expect(document.querySelector(".gameArea")).toHaveClass("collision-damage");
  expect(fizzleSound).toHaveBeenCalledWith(0.5);
  expect(setHealth).toHaveBeenCalledTimes(1);
  expect(setHealth.mock.calls[0][0](80)).toBe(75);

  act(() => jest.advanceTimersByTime(500));
  expect(document.querySelector(".gameArea")).not.toHaveClass("collision-damage");
  hasCollided = false;
  act(() => jest.advanceTimersByTime(400));

  expect(document.querySelector(".word")).toHaveTextContent("Report");
  fireEvent.keyDown(window, { key: "R" });
  expect(document.querySelector(".word")).toHaveClass("active");
});

test("marks the fifth story word as SHIELD and restores capped force field health", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });
  const setHealth = jest.fn();

  render(
    <GameArea
      health={80}
      isPaused={false}
      setHealth={setHealth}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(5000));
  const words = document.querySelectorAll(".word");
  expect(words).toHaveLength(5);
  expect(
    new Set(Array.from(words, (word) => (word as HTMLElement).style.top)).size
  ).toBe(5);
  expect(words[4]).toHaveClass("power-up--shield");
  expect(words[4].querySelector(".word__power-up")).toHaveTextContent("SHIELD +10");

  "Gloves".split("").forEach((key) => fireEvent.keyDown(window, { key }));

  expect(setHealth).toHaveBeenCalledTimes(1);
  const restoreHealth = setHealth.mock.calls[0][0];
  expect(restoreHealth(80)).toBe(90);
  expect(restoreHealth(95)).toBe(100);
});

test("stores a full-health SHIELD as buffer armor and spends it on collision", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  let shouldCollide = false;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const index = Number(this.getAttribute("data-index"));
    const left = shouldCollide && index === 0 ? 10 : 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });
  const setHealth = jest.fn();
  const onArcadeStateChange = jest.fn();

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={setHealth}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={onArcadeStateChange}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(5000));
  "Gloves".split("").forEach((key) => fireEvent.keyDown(window, { key }));

  expect(setHealth).not.toHaveBeenCalled();
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ shieldBuffer: 10 })
  );

  shouldCollide = true;
  act(() => jest.advanceTimersByTime(100));
  expect(setHealth).not.toHaveBeenCalled();
  expect(document.querySelector(".gameArea")).toHaveClass("collision-absorbed");
  expect(fizzleSound).toHaveBeenCalledWith(0.5);
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ shieldBuffer: 5 })
  );
});

test("stores PULSE power-ups until Enter clears threats near the force field", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const index = Number(this.getAttribute("data-index"));
    const left = index === 15 ? 700 : index === 16 ? 900 : 100;
    return { left, right: left + 20, top: 100, bottom: 120, width: 20, height: 20, x: left, y: 100, toJSON: () => ({}) };
  });
  const onArcadeStateChange = jest.fn();

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={onArcadeStateChange}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(15000));
  const words = document.querySelectorAll(".word");
  expect(words[9]).toHaveClass("power-up--freeze");
  expect(words[9].querySelector(".word__power-up")).toHaveTextContent("FREEZE");
  expect(words[14]).toHaveClass("power-up--pulse");
  expect(words[14].querySelector(".word__power-up")).toHaveTextContent("PULSE");

  [
    "Cadet", "Report", "Locker", "Helmet", "Gloves",
    "Console", "Systems", "Online", "Radar", "Calibrate",
  ].forEach((word) => word.split("").forEach((key) => fireEvent.keyDown(window, { key })));

  expect(freezeSound).toHaveBeenCalledWith(0.5);
  expect(document.querySelector(".gameArea")).toHaveClass("frozen");
  expect(document.querySelector(".freeze-effect--freezing")).toHaveTextContent("CRYO LOCK");
  "Keyboard".split("").forEach((key) => fireEvent.keyDown(window, { key }));
  expect(words[10]).toHaveClass("pop");
  act(() => jest.advanceTimersByTime(700));
  expect(document.querySelector(".freeze-effect--frozen")).toBeInTheDocument();
  act(() => jest.advanceTimersByTime(3300));
  expect(thawSound).toHaveBeenCalledWith(0.5);
  expect(document.querySelector(".gameArea")).not.toHaveClass("frozen");
  expect(document.querySelector(".freeze-effect--thawing")).toHaveTextContent("SYSTEMS THAWED");
  act(() => jest.advanceTimersByTime(800));
  expect(document.querySelector(".freeze-effect")).not.toBeInTheDocument();
  act(() => jest.advanceTimersByTime(5000));

  const nearbyTarget = document.querySelector('[data-index="15"]');
  const distantTarget = document.querySelector('[data-index="16"]');
  expect(nearbyTarget).toBeInTheDocument();
  expect(distantTarget).toBeInTheDocument();

  ["Practice", "Targets", "Approach"].forEach((word) =>
    word.split("").forEach((key) => fireEvent.keyDown(window, { key }))
  );
  fireEvent.keyDown(window, { key: "E" });
  expect(words[14]).toHaveClass("active");
  "ngines".split("").forEach((key) => fireEvent.keyDown(window, { key }));

  expect(pulseSound).not.toHaveBeenCalled();
  expect(document.querySelector(".pulse-wave")).not.toBeInTheDocument();
  expect(nearbyTarget).not.toHaveClass("pop");
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ pulseCharges: 1 })
  );

  fireEvent.keyDown(window, { key: "Enter" });
  expect(pulseSound).toHaveBeenCalledWith(0.5);
  expect(document.querySelectorAll(".word.pop").length).toBeGreaterThan(0);
  expect(document.querySelector(".pulse-laser")).toBeInTheDocument();
  expect(document.querySelector(".pulse-wave")).toBeInTheDocument();
  expect(nearbyTarget).toHaveClass("pop");
  expect(distantTarget).not.toHaveClass("pop");
  expect(document.querySelector(".word.active")).not.toBeInTheDocument();
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ pulseCharges: 0 })
  );
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ combo: 15, longestStreak: 15 })
  );
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ isOverdrive: true })
  );

  act(() => jest.advanceTimersByTime(650));
  expect(document.querySelector(".pulse-wave")).not.toBeInTheDocument();
  expect(distantTarget).toBeInTheDocument();
});

test("breaks the combo on an incorrect printable key", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });
  const onArcadeStateChange = jest.fn();

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={onArcadeStateChange}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  "Cadet".split("").forEach((key) => fireEvent.keyDown(window, { key }));
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ combo: 1, longestStreak: 1 })
  );

  fireEvent.keyDown(window, { key: "x" });
  expect(onArcadeStateChange).toHaveBeenCalledWith(
    expect.objectContaining({ combo: 0, longestStreak: 1 })
  );
});

test("shakes an active word and plays an error cue without losing progress", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  const word = document.querySelector(".word");
  fireEvent.keyDown(window, { key: "C" });
  fireEvent.keyDown(window, { key: "x" });

  expect(word).toHaveClass("active", "mistyped");
  expect(mistypeSound).toHaveBeenCalledWith(0.5);
  act(() => jest.advanceTimersByTime(260));
  expect(word).toHaveClass("active");
  expect(word).not.toHaveClass("mistyped");

  "adet".split("").forEach((key) => fireEvent.keyDown(window, { key }));
  expect(word).toHaveClass("pop");
});

test("keeps a collided letter in its scrolling position while it fades", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0);
  let hasCollided = false;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = hasCollided ? 10 : 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });

  const setHealth = jest.fn();
  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={setHealth}
      setLevelScore={jest.fn()}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={0}
      surgePhase="standard"
    />
  );

  act(() => jest.advanceTimersByTime(1000));
  const letter = document.querySelector(".letter");
  expect(letter).toHaveClass("scroll-speed-8");

  hasCollided = true;
  act(() => jest.advanceTimersByTime(16));
  expect(letter).toHaveClass("scroll-speed-8", "fizzle");
  expect(document.querySelector(".gameArea")).toHaveClass("collision-damage");
  expect(fizzleSound).toHaveBeenCalledWith(0.5);
  expect(setHealth.mock.calls[0][0](100)).toBe(95);

  act(() => jest.advanceTimersByTime(499));
  expect(letter).toBeInTheDocument();
  act(() => jest.advanceTimersByTime(1));
  expect(letter).not.toBeInTheDocument();
});

test("Core Surge uses its authored finale bank, faster cadence, cue, and score bonus", () => {
  jest.useFakeTimers();
  jest.spyOn(Math, "random").mockReturnValue(0.99);
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this.classList.contains("gameArea")) {
      return { left: 0, right: 1000, top: 0, bottom: 400, width: 1000, height: 400, x: 0, y: 0, toJSON: () => ({}) };
    }
    const left = 100;
    return { left, right: left + 20, top: 0, bottom: 20, width: 20, height: 20, x: left, y: 0, toJSON: () => ({}) };
  });
  const setLevelScore = jest.fn();
  const music = document.createElement("audio");
  music.id = "background-music";
  document.body.appendChild(music);

  render(
    <GameArea
      health={100}
      isPaused={false}
      setHealth={jest.fn()}
      setLevelScore={setLevelScore}
      onTotalKeystrokesChange={jest.fn()}
      onCorrectKeystrokesChange={jest.fn()}
      onArcadeStateChange={jest.fn()}
      selectedLevel={3}
      surgePhase="active"
    />
  );

  expect(document.querySelector(".gameArea")).toHaveClass("core-surge");
  expect(document.querySelector(".surge-announcement")).toHaveTextContent("CORE SURGE");
  expect(surgeSound).toHaveBeenCalledWith(0.5);
  expect(music.playbackRate).toBe(1.08);

  act(() => jest.advanceTimersByTime(899));
  expect(document.querySelector(".word")).not.toBeInTheDocument();
  act(() => jest.advanceTimersByTime(1));
  expect(document.querySelector(".word")).toHaveTextContent("SurgeIncoming!");

  "SurgeIncoming!".split("").forEach((key) => fireEvent.keyDown(window, { key }));
  const addScore = setLevelScore.mock.calls[0][0];
  expect(addScore(0)).toBe(9);
  music.remove();
});
