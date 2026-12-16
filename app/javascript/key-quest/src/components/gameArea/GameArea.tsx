import React, { useEffect, useState, useRef } from "react";
import { useGameSettings } from "hooks/useGameSettings";
import { useSoundSettings } from "hooks/useSoundSettings";
import {
  dingSound,
  fizzleSound,
  freezeSound,
  pulseSound,
  thawSound,
} from "sounds/index";
import { ImageGallery } from "components/imageGallery";
import { VisualKeyboard } from "components/visualKeyboard";
import { Letter } from "components/letter";
import { Word } from "components/word";
import levels, { Difficulty } from "levels";

import "./gameArea.sass";
import DIFFICULTIES from "difficulties";

interface GameElement {
  char: string;
  powerUp?: PowerUp;
  top: number;
  typed: boolean; //Indicating if the element has been typed
  isPaused: boolean;
  isVisible: boolean;
  isPopping?: boolean;
  isFizzing?: boolean;
  hasCollided?: boolean;
}

type PowerUp = "shield" | "freeze" | "pulse";
type FreezePhase = "freezing" | "frozen" | "thawing";

interface PulseWave {
  x: number;
  y: number;
}

export interface ArcadeState {
  combo: number;
  isOverdrive: boolean;
  longestStreak: number;
  powerUpMessage: string;
  reactorCharge: number;
}

const FREEZE_DURATION = 4000;
const FREEZE_IMPACT_DURATION = 700;
const THAW_IMPACT_DURATION = 800;
const OVERDRIVE_DURATION = 6000;
const PULSE_RADIUS = 230;
const PULSE_WAVE_DURATION = 650;
const POWER_UP_INTERVAL = 5;
const POWER_UPS: PowerUp[] = ["shield", "freeze", "pulse"];
const SHIELD_BOOST_AMOUNT = 10;

interface GameAreaProps {
  isPaused: boolean;
  setHealth: React.Dispatch<React.SetStateAction<number>>;
  setLevelScore: React.Dispatch<React.SetStateAction<number>>;
  onTotalKeystrokesChange: React.Dispatch<React.SetStateAction<number>>;
  onCorrectKeystrokesChange: React.Dispatch<React.SetStateAction<number>>;
  onArcadeStateChange: (state: ArcadeState) => void;
  selectedLevel: number;
}

const GameArea: React.FC<GameAreaProps> = ({
  isPaused,
  setHealth,
  setLevelScore,
  onTotalKeystrokesChange,
  onCorrectKeystrokesChange,
  onArcadeStateChange,
  selectedLevel,
}) => {
  const { gameSettings } = useGameSettings();
  const { difficulty, autoSpawnEnabled, spawnInterval, scrollSpeed } =
    gameSettings!;

  const { soundSettings } = useSoundSettings();
  const { isFxSoundOn, fxVolume } = soundSettings!;

  const [elements, setElements] = useState<GameElement[]>([]);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [typedChars, setTypedChars] = useState<number>(0);
  const [currentChar, setCurrentChar] = useState<string>("");
  const [combo, setCombo] = useState(0);
  const [freezePhase, setFreezePhase] = useState<FreezePhase | null>(null);
  const [isFrozen, setIsFrozen] = useState(false);
  const [isOverdrive, setIsOverdrive] = useState(false);
  const [longestStreak, setLongestStreak] = useState(0);
  const [powerUpMessage, setPowerUpMessage] = useState("");
  const [pulseWave, setPulseWave] = useState<PulseWave | null>(null);
  const [reactorCharge, setReactorCharge] = useState(0);

  const level = levels[selectedLevel];
  const words = level.words[difficulty as Difficulty];
  const letters = level.letters;

  const elementsRef = useRef<GameElement[]>([]);
  const wordIndexRef = useRef(0);

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  useEffect(() => {
    wordIndexRef.current = 0;
  }, [difficulty, selectedLevel]);

  useEffect(() => {
    if (activeWordIndex === null) setTypedChars(0);
  }, [activeWordIndex]);

  useEffect(() => {
    onArcadeStateChange({
      combo,
      isOverdrive,
      longestStreak,
      powerUpMessage,
      reactorCharge,
    });
  }, [combo, isOverdrive, longestStreak, powerUpMessage, reactorCharge]);

  useEffect(() => {
    if (!isOverdrive) return;
    const timeout = setTimeout(() => setIsOverdrive(false), OVERDRIVE_DURATION);
    return () => clearTimeout(timeout);
  }, [isOverdrive]);

  useEffect(() => {
    if (!isFrozen) return;
    setFreezePhase("freezing");
    const holdTimeout = setTimeout(
      () => setFreezePhase("frozen"),
      FREEZE_IMPACT_DURATION
    );
    const thawTimeout = setTimeout(() => {
      setIsFrozen(false);
      setFreezePhase("thawing");
      if (isFxSoundOn) thawSound(fxVolume);
    }, FREEZE_DURATION);
    return () => {
      clearTimeout(holdTimeout);
      clearTimeout(thawTimeout);
    };
  }, [isFrozen]);

  useEffect(() => {
    if (freezePhase !== "thawing") return;
    const timeout = setTimeout(
      () => setFreezePhase(null),
      THAW_IMPACT_DURATION
    );
    return () => clearTimeout(timeout);
  }, [freezePhase]);

  useEffect(() => {
    if (reactorCharge < 100 || isOverdrive) return;
    setReactorCharge(0);
    setIsOverdrive(true);
    setPowerUpMessage("OVERDRIVE · 2× SCORE");
  }, [reactorCharge, isOverdrive]);

  useEffect(() => {
    if (!powerUpMessage) return;
    const timeout = setTimeout(() => setPowerUpMessage(""), 2400);
    return () => clearTimeout(timeout);
  }, [powerUpMessage]);

  const getRandomElement = () => {
    const isWord = Math.random() > 0.5 && wordIndexRef.current < words.length;
    let char: string;
    let powerUp: PowerUp | undefined;

    if (isWord) {
      if ((wordIndexRef.current + 1) % POWER_UP_INTERVAL === 0) {
        const rewardIndex = (wordIndexRef.current + 1) / POWER_UP_INTERVAL - 1;
        powerUp = POWER_UPS[rewardIndex % POWER_UPS.length];
      }
      char = words[wordIndexRef.current];
      wordIndexRef.current += 1;
    } else {
      char = letters[Math.floor(Math.random() * letters.length)];
    }

    if (difficulty === "easy") {
      char = char.toLowerCase();
    }
    // Random top position as a percentage of the GameArea height
    const top = Math.random() * 100;

    return {
      char,
      powerUp,
      top,
      typed: false,
      isPaused: false,
      isVisible: true,
    };
  };

  // Function to handle pop effect and removal
  const triggerPopEffect = (elementIndex: number, playSound = true) => {
    const popDuration = 500; // Duration of the pop effect
    if (playSound && isFxSoundOn) dingSound(fxVolume);

    setElements((prevElements) =>
      prevElements.map((el, index) =>
        index === elementIndex ? { ...el, isPopping: true } : el
      )
    );

    setTimeout(() => {
      setElements((prevElements) =>
        prevElements.map((el, index) =>
          index === elementIndex
            ? { ...el, isVisible: false, isPopping: false, typed: false }
            : el
          )
      );
      setActiveWordIndex((currentIndex) =>
        currentIndex === elementIndex ? null : currentIndex
      );
    }, popDuration);
  };

  const triggerPulseEffect = (originIndex: number) => {
    const affectedIndexes = new Set([originIndex]);
    const gameArea = document.querySelector<HTMLElement>(".gameArea");
    const origin = document.querySelector<HTMLElement>(
      `[data-index="${originIndex}"]`
    );

    if (gameArea && origin) {
      const gameAreaRect = gameArea.getBoundingClientRect();
      const originRect = origin.getBoundingClientRect();
      const originX = originRect.left + originRect.width / 2;
      const originY = originRect.top + originRect.height / 2;

      setPulseWave({
        x: originX - gameAreaRect.left,
        y: originY - gameAreaRect.top,
      });

      elementsRef.current.forEach((element, index) => {
        if (!element.isVisible || element.hasCollided) return;
        const target = document.querySelector<HTMLElement>(
          `[data-index="${index}"]`
        );
        if (!target) return;
        const targetRect = target.getBoundingClientRect();
        const closestX = Math.max(
          targetRect.left,
          Math.min(originX, targetRect.right)
        );
        const closestY = Math.max(
          targetRect.top,
          Math.min(originY, targetRect.bottom)
        );
        if (Math.hypot(closestX - originX, closestY - originY) <= PULSE_RADIUS) {
          affectedIndexes.add(index);
        }
      });
    }

    setActiveWordIndex(null);
    setElements((prevElements) =>
      prevElements.map((element, index) =>
        affectedIndexes.has(index) && element.isVisible && !element.hasCollided
          ? { ...element, isPopping: true }
          : element
      )
    );
    setTimeout(() => {
      setElements((prevElements) =>
        prevElements.map((element, index) =>
          affectedIndexes.has(index) && element.isPopping
            ? { ...element, isVisible: false, isPopping: false, typed: false }
            : element
        )
      );
      setActiveWordIndex(null);
    }, 500);
    setTimeout(() => setPulseWave(null), PULSE_WAVE_DURATION);
  };

  // Function to handle Fizzle effect and removal
  const triggerFizzleEffect = (elementIndex: number) => {
    const fizzleDuration = 500;

    if (isFxSoundOn) fizzleSound(fxVolume);
    setElements((prevElements) =>
      prevElements.map((element, index) =>
        index === elementIndex ? { ...element, isFizzing: true } : element
      )
    );
    setTimeout(() => {
      setElements((prevElements) =>
        prevElements.map((element, index) =>
          index === elementIndex
            ? { ...element, isVisible: false, isFizzing: false, typed: false }
            : element
        )
      );
      setActiveWordIndex((currentIndex) =>
        currentIndex === elementIndex ? null : currentIndex
      );
    }, fizzleDuration);
  };

  const completeTarget = (element: GameElement, elementIndex: number, basePoints: number) => {
    const nextCombo = combo + 1;
    const comboMultiplier = 1 + Math.min(Math.floor(nextCombo / 5), 3) * 0.25;
    const overdriveMultiplier = isOverdrive ? 2 : 1;
    const scoreMultiplier = DIFFICULTIES[difficulty].scoreMultiplier;
    const points = Math.round(basePoints * scoreMultiplier * comboMultiplier * overdriveMultiplier);

    setCombo(nextCombo);
    setLongestStreak((current) => Math.max(current, nextCombo));
    setLevelScore((current) => current + points);
    setReactorCharge((current) => {
      if (isOverdrive) return current;
      return Math.min(100, current + Math.min(30, 8 + element.char.length * 2));
    });

    if (element.powerUp === "shield") {
      setHealth((current) => Math.min(current + SHIELD_BOOST_AMOUNT, 100));
      setPowerUpMessage("SHIELD · FIELD +10");
      triggerPopEffect(elementIndex);
    } else if (element.powerUp === "freeze") {
      setIsFrozen(true);
      setPowerUpMessage("FREEZE · THREATS FROZEN");
      if (isFxSoundOn) freezeSound(fxVolume);
      triggerPopEffect(elementIndex, false);
    } else if (element.powerUp === "pulse") {
      setPowerUpMessage("PULSE · LOCAL SECTOR CLEARED");
      if (isFxSoundOn) pulseSound(fxVolume);
      triggerPulseEffect(elementIndex);
    } else {
      triggerPopEffect(elementIndex);
    }
  };

  const triggerShieldCollisionEffect = () => {
    const gameArea = document.querySelector(".gameArea") as HTMLElement | null;
    if (gameArea) {
      gameArea.style.setProperty("--after-background", "red");
      setTimeout(() => {
        gameArea.style.removeProperty("--after-background");
      }, 500);
    }
  };

  useEffect(() => {
    if (autoSpawnEnabled) {
      const allElementsInvisible = elements.every((el) => !el.isVisible);

      if (allElementsInvisible) {
        const newElement = getRandomElement();
        setElements((prevElements) => [...prevElements, newElement]);
      }
    }
  }, [elements, autoSpawnEnabled]);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (isPaused || event.key.length !== 1) return;

      onTotalKeystrokesChange((prev) => prev + 1);

      let updatedElements = [...elementsRef.current];
      let matched = false;

      // If there is currently an active word being typed:
      if (activeWordIndex !== null) {
        const activeElement = updatedElements[activeWordIndex];

        if (activeElement && typeof activeElement.char === "string") {
          const targetChar = activeElement.char[typedChars];

          if (targetChar && event.key === targetChar) {
            matched = true;
            onCorrectKeystrokesChange((prev) => prev + 1);
            if (typedChars === activeElement.char.length - 1) {
              // Word completed
              setActiveWordIndex(null);
              setTypedChars(0);
              completeTarget(activeElement, activeWordIndex, 5);
            } else {
              // Continue typing the word
              setTypedChars(typedChars + 1);
            }
          }
        }
      } else {
        for (let index = 0; index < updatedElements.length; index++) {
          const el = updatedElements[index];

          if (typeof el.char === "string") {
            const targetChar = el.char[0];

            // Check if element is marked as popped
            if (el.isPopping) continue;

            if (el.isVisible && targetChar && event.key === targetChar) {
              matched = true;
              onCorrectKeystrokesChange((prev) => prev + 1);
              if (el.char.length === 1) {
                // Single letter, pop effect and increase score
                completeTarget(el, index, 1);
              } else {
                // Start typing a word
                setActiveWordIndex(index);
                setTypedChars(1);
              }
              // Exit loop after finding a match
              break;
            }
          }
        }
      }

      if (!matched) setCombo(0);

    };

    if (!isPaused) {
      window.addEventListener("keydown", handleKeyPress);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [activeWordIndex, combo, typedChars, isOverdrive, isPaused, fxVolume, isFxSoundOn]);

  useEffect(() => {
    let interval: any;

    if (!isPaused && !isFrozen) {
      interval = setInterval(() => {
        setElements((prev) => [...prev, getRandomElement()]);
      }, spawnInterval * (isOverdrive ? 1.5 : 1));
    }

    return () => clearInterval(interval);
  }, [isPaused, isFrozen, isOverdrive, difficulty]);

  useEffect(() => {
    const checkCollision = () => {
      const gameArea = document.querySelector(".gameArea");

      if (gameArea) {
        const gameAreaRect = gameArea.getBoundingClientRect();
        // Iterate over each game element to check for collision
        elements.forEach((el, index) => {
          if (isFrozen || el.hasCollided || el.isPopping || !el.isVisible) return;

          const elementRef = document.querySelector(`[data-index="${index}"]`);

          if (elementRef) {
            const elementRect = elementRef.getBoundingClientRect();
            // Check if the element has collided with the GameArea edge
            // Todo - Check if element has been marked as `pop` so we don't collide correct characters
            if (elementRect.left <= gameAreaRect.left + 20) {
              // Mark element as collided:
              setElements((prevElements) =>
                prevElements.map((elem, idx) =>
                  idx === index ? { ...elem, hasCollided: true } : elem
                )
              );

              // If the element is the active word, reset the active word index
              setActiveWordIndex((currentIndex) =>
                currentIndex === index ? null : currentIndex
              );

              // Handle the collision:
              setCombo(0);
              triggerShieldCollisionEffect();
              // Deduct health
              setHealth((prevHealth) => Math.max(prevHealth - 5, 0));
              // Fizzle the word
              triggerFizzleEffect(index);
            }
          }
        });
      }
    };

    // Set an interval to repeatedly check for collisions
    const interval = setInterval(checkCollision, 100);
    return () => clearInterval(interval);
  }, [elements, isFrozen, setHealth, isFxSoundOn, fxVolume]);

  useEffect(() => {
    const determineNextChar = () => {
      // If there is an active word being typed
      if (activeWordIndex !== null) {
        const activeElement = elements[activeWordIndex];

        // Check if the active element is a string and find the next character
        if (activeElement && typeof activeElement.char === "string") {
          const nextChar = activeElement.char[typedChars];
          if (nextChar) {
            setCurrentChar(nextChar);
            return;
          }
        }
      }

      // If no active word, find the next visible element
      for (const element of elements) {
        if (
          element.isVisible &&
          !element.hasCollided &&
          !element.isPopping &&
          typeof element.char === "string" &&
          !element.typed
        ) {
          setCurrentChar(element.char[0]);
          return;
        }
      }

      // If no visible elements, set currentChar to an empty string
      setCurrentChar("");
    };

    determineNextChar();
  }, [elements, activeWordIndex, typedChars]);

  const levelImages = level.levelImages ?? [];

  return (
    <div className={`gameArea${isOverdrive ? " overdrive" : ""}${isFrozen ? " frozen" : ""}${freezePhase === "thawing" ? " thawing" : ""}`}>
      {freezePhase && (
        <div className={`freeze-effect freeze-effect--${freezePhase}`} aria-hidden="true">
          {freezePhase !== "frozen" && (
            <span className="freeze-effect__label">
              {freezePhase === "freezing" ? "CRYO LOCK" : "SYSTEMS THAWED"}
            </span>
          )}
        </div>
      )}
      {pulseWave && (
        <div
          className="pulse-wave"
          style={{
            height: PULSE_RADIUS * 2,
            left: pulseWave.x,
            top: pulseWave.y,
            width: PULSE_RADIUS * 2,
          }}
          aria-hidden="true"
        />
      )}
      {<ImageGallery srcs={levelImages} />}
      {elements.map((element, index) =>
        element.isVisible ? (
          element.char.length === 1 ? (
            <Letter
              key={index}
              ref={(ref) =>
                ref && ref.setAttribute("data-index", index.toString())
              }
              letter={element.char}
              style={{ top: `${element.top}%` }}
              isPaused={isPaused || isFrozen}
              isVisible={element.isVisible}
              className={`scroll-speed-${scrollSpeed}${
                element.isPopping ? " pop" : element.isFizzing ? " fizzle" : ""
              }`}
            />
          ) : (
            <Word
              key={index}
              ref={(ref) =>
                ref && ref.setAttribute("data-index", index.toString())
              }
              word={element.char}
              style={{ top: `${element.top}%` }}
              isPaused={isPaused || isFrozen}
              isActive={index === activeWordIndex}
              powerUp={element.powerUp}
              typedChars={typedChars}
              isVisible={element.isVisible}
              className={`scroll-speed-${scrollSpeed}${
                element.isPopping ? " pop" : element.isFizzing ? " fizzle" : ""
              }`}
            />
          )
        ) : null
      )}
      <VisualKeyboard nextKey={currentChar} />
    </div>
  );
};

export default GameArea;
