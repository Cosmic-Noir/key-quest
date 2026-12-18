import React, { useEffect, useState, useRef } from "react";
import { useGameSettings } from "hooks/useGameSettings";
import { useSoundSettings } from "hooks/useSoundSettings";
import {
  dingSound,
  fizzleSound,
  freezeSound,
  mistypeSound,
  pulseSound,
  surgeIncomingSound,
  surgeSound,
  thawSound,
} from "sounds/index";
import { ImageGallery } from "components/imageGallery";
import { VisualKeyboard } from "components/visualKeyboard";
import { Letter } from "components/letter";
import { Word } from "components/word";
import levels, { Difficulty, SurgePhase } from "levels";

import "./gameArea.sass";
import DIFFICULTIES from "difficulties";

interface GameElement {
  char: string;
  powerUp?: PowerUp;
  top: number;
  typed: boolean; //Indicating if the element has been typed
  isPaused: boolean;
  isVisible: boolean;
  isInputReady: boolean;
  isFullyVisible: boolean;
  isPopping?: boolean;
  isFizzing?: boolean;
  hasCollided?: boolean;
}

type PowerUp = "shield" | "freeze" | "pulse";
type FreezePhase = "freezing" | "frozen" | "thawing";
type CollisionFeedback = "damage" | "absorbed" | null;

interface PulseWave {
  radius: number;
  x: number;
  y: number;
}

export interface ArcadeState {
  combo: number;
  isOverdrive: boolean;
  longestStreak: number;
  pulseCharges: number;
  powerUpMessage: string;
  reactorCharge: number;
  shieldBuffer: number;
}

const FREEZE_DURATION = 4000;
const FREEZE_IMPACT_DURATION = 700;
const THAW_IMPACT_DURATION = 800;
const OVERDRIVE_DURATION = 6000;
const PULSE_ORIGIN_X = 24;
const PULSE_SCREEN_COVERAGE = 0.75;
const PULSE_WAVE_DURATION = 650;
const POWER_UP_INTERVAL = 5;
const TUTORIAL_POWER_UP_INTERVAL = 5;
const POWER_UPS: PowerUp[] = ["shield", "freeze", "pulse"];
const SHIELD_BOOST_AMOUNT = 10;
const SHIELD_BUFFER_MAX = 30;
const COLLISION_DAMAGE = 5;
const MISTYPE_FEEDBACK_DURATION = 260;
const TARGET_LANES = [10, 21, 32, 43, 54, 65, 76, 87];
const RECENT_LANES_TO_AVOID = 6;

interface GameAreaProps {
  health: number;
  isPaused: boolean;
  setHealth: React.Dispatch<React.SetStateAction<number>>;
  setLevelScore: React.Dispatch<React.SetStateAction<number>>;
  onTotalKeystrokesChange: React.Dispatch<React.SetStateAction<number>>;
  onCorrectKeystrokesChange: React.Dispatch<React.SetStateAction<number>>;
  onArcadeStateChange: (state: ArcadeState) => void;
  selectedLevel: number;
  surgePhase: SurgePhase;
  tutorialEnabled?: boolean;
  onTutorialPauseChange?: (isPaused: boolean) => void;
  onTutorialSafetyFocusChange?: (isFocused: boolean) => void;
}

type TutorialStage = "waiting" | "match" | "word" | "briefing" | "powerUp" | "pulseReady" | null;

const GameArea: React.FC<GameAreaProps> = ({
  health,
  isPaused,
  setHealth,
  setLevelScore,
  onTotalKeystrokesChange,
  onCorrectKeystrokesChange,
  onArcadeStateChange,
  selectedLevel,
  surgePhase,
  tutorialEnabled = false,
  onTutorialPauseChange,
  onTutorialSafetyFocusChange,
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
  const [pulseCharges, setPulseCharges] = useState(0);
  const [reactorCharge, setReactorCharge] = useState(0);
  const [shieldBuffer, setShieldBuffer] = useState(0);
  const [mistypedWordIndex, setMistypedWordIndex] = useState<number | null>(null);
  const [collisionFeedback, setCollisionFeedback] =
    useState<CollisionFeedback>(null);
  const [tutorialStage, setTutorialStage] = useState<TutorialStage>(
    tutorialEnabled ? "waiting" : null
  );
  const [tutorialSkipped, setTutorialSkipped] = useState(false);
  const [seenPowerUps, setSeenPowerUps] = useState<PowerUp[]>([]);
  const [hasTaughtPulseActivation, setHasTaughtPulseActivation] = useState(false);

  const level = levels[selectedLevel];
  const words = level.words[difficulty as Difficulty];
  const letters = level.letters;

  const elementsRef = useRef<GameElement[]>([]);
  const wordIndexRef = useRef(0);
  const surgeWordIndexRef = useRef(0);
  const shieldBufferRef = useRef(0);
  const freezeRemainingRef = useRef(FREEZE_DURATION);
  const freezeStartedAtRef = useRef<number | null>(null);
  const mistypeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collisionFeedbackTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);
  const collidedIndexesRef = useRef(new Set<number>());

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);

  const isTutorialPaused = Boolean(tutorialStage && tutorialStage !== "waiting");
  const isGameplayPaused = isPaused || isTutorialPaused;

  useEffect(() => {
    onTutorialPauseChange?.(isTutorialPaused);
  }, [isTutorialPaused, onTutorialPauseChange]);

  useEffect(
    () => () => onTutorialPauseChange?.(false),
    [onTutorialPauseChange]
  );

  useEffect(() => {
    onTutorialSafetyFocusChange?.(
      tutorialStage === "briefing" || tutorialStage === "pulseReady"
    );
  }, [onTutorialSafetyFocusChange, tutorialStage]);

  useEffect(
    () => () => onTutorialSafetyFocusChange?.(false),
    [onTutorialSafetyFocusChange]
  );

  useEffect(() => {
    shieldBufferRef.current = shieldBuffer;
  }, [shieldBuffer]);

  useEffect(() => () => {
    if (mistypeTimeoutRef.current) clearTimeout(mistypeTimeoutRef.current);
    if (collisionFeedbackTimeoutRef.current) {
      clearTimeout(collisionFeedbackTimeoutRef.current);
    }
  }, []);

  useEffect(() => {
    wordIndexRef.current = 0;
    surgeWordIndexRef.current = 0;
  }, [difficulty, selectedLevel]);

  useEffect(() => {
    if (!isFxSoundOn) return;
    if (surgePhase === "warning") surgeIncomingSound(fxVolume);
    if (surgePhase === "active") surgeSound(fxVolume);
  }, [surgePhase, isFxSoundOn, fxVolume]);

  useEffect(() => {
    const music = document.getElementById("background-music") as HTMLAudioElement | null;
    if (!music) return;
    music.playbackRate = surgePhase === "active" ? 1.08 : surgePhase === "warning" ? 1.03 : 1;
    return () => {
      music.playbackRate = 1;
    };
  }, [surgePhase]);

  useEffect(() => {
    if (activeWordIndex === null) setTypedChars(0);
  }, [activeWordIndex]);

  useEffect(() => {
    if (!tutorialEnabled || tutorialStage !== "waiting" || !currentChar) return;
    setTutorialStage("match");
  }, [currentChar, tutorialEnabled, tutorialStage]);

  const tutorialPowerUpCandidateIndex = elements.findIndex(
    (element) =>
      element.isVisible &&
      element.isFullyVisible &&
      !element.hasCollided &&
      !element.isPopping &&
      !element.isFizzing &&
      element.powerUp &&
      !seenPowerUps.includes(element.powerUp)
  );

  useEffect(() => {
    if (
      !tutorialEnabled ||
      tutorialSkipped ||
      tutorialStage !== null ||
      activeWordIndex !== null ||
      tutorialPowerUpCandidateIndex < 0
    ) return;

    setTutorialStage("powerUp");
  }, [activeWordIndex, tutorialEnabled, tutorialPowerUpCandidateIndex, tutorialSkipped, tutorialStage]);

  useEffect(() => {
    if (
      tutorialStage !== "briefing" &&
      tutorialStage !== "powerUp" &&
      tutorialStage !== "pulseReady"
    ) return;

    const continueOnEnter = (event: KeyboardEvent) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      if (tutorialStage === "powerUp") {
        const powerUp = elements.find(
          (element) =>
            element.isVisible &&
            element.isInputReady &&
            element.powerUp &&
            !seenPowerUps.includes(element.powerUp)
        )?.powerUp;
        if (powerUp) setSeenPowerUps((seen) => [...seen, powerUp]);
      }
      if (tutorialStage === "pulseReady") setHasTaughtPulseActivation(true);
      setTutorialStage(null);
    };

    window.addEventListener("keydown", continueOnEnter);
    return () => window.removeEventListener("keydown", continueOnEnter);
  }, [elements, seenPowerUps, tutorialStage]);

  useEffect(() => {
    onArcadeStateChange({
      combo,
      isOverdrive,
      longestStreak,
      pulseCharges,
      powerUpMessage,
      reactorCharge,
      shieldBuffer,
    });
  }, [combo, isOverdrive, longestStreak, pulseCharges, powerUpMessage, reactorCharge, shieldBuffer]);

  useEffect(() => {
    if (!isOverdrive) return;
    const timeout = setTimeout(() => setIsOverdrive(false), OVERDRIVE_DURATION);
    return () => clearTimeout(timeout);
  }, [isOverdrive]);

  useEffect(() => {
    if (!isFrozen) {
      freezeRemainingRef.current = FREEZE_DURATION;
      freezeStartedAtRef.current = null;
      return;
    }
    if (isGameplayPaused) return;

    freezeStartedAtRef.current = Date.now();
    const thawTimeout = setTimeout(() => {
      freezeRemainingRef.current = 0;
      freezeStartedAtRef.current = null;
      setIsFrozen(false);
      setFreezePhase("thawing");
      if (isFxSoundOn) thawSound(fxVolume);
    }, freezeRemainingRef.current);

    return () => {
      clearTimeout(thawTimeout);
      if (freezeStartedAtRef.current !== null) {
        freezeRemainingRef.current = Math.max(
          0,
          freezeRemainingRef.current - (Date.now() - freezeStartedAtRef.current)
        );
        freezeStartedAtRef.current = null;
      }
    };
  }, [isFrozen, isGameplayPaused, isFxSoundOn, fxVolume]);

  useEffect(() => {
    if (!isFrozen) return;
    setFreezePhase("freezing");
  }, [isFrozen]);

  useEffect(() => {
    if (!isFrozen || freezePhase !== "freezing" || isGameplayPaused) return;
    const holdTimeout = setTimeout(
      () => setFreezePhase("frozen"),
      FREEZE_IMPACT_DURATION
    );
    return () => clearTimeout(holdTimeout);
  }, [freezePhase, isFrozen, isGameplayPaused]);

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

  const getTargetTop = (currentElements: GameElement[]) => {
    const blockedLanes = new Set(
      currentElements
        .filter((element) => element.isVisible && !element.hasCollided)
        .slice(-RECENT_LANES_TO_AVOID)
        .map((element) => element.top)
    );
    const startingLane = Math.floor(Math.random() * TARGET_LANES.length);

    for (let offset = 0; offset < TARGET_LANES.length; offset += 1) {
      const lane = TARGET_LANES[(startingLane + offset) % TARGET_LANES.length];
      if (!blockedLanes.has(lane)) return lane;
    }

    return TARGET_LANES[startingLane];
  };

  const getRandomElement = (currentElements: GameElement[] = elementsRef.current) => {
    const surgeWords = level.surge?.words[difficulty as Difficulty];
    const isSurge = surgePhase === "active" && Boolean(surgeWords);
    const activeWords = isSurge ? surgeWords! : words;
    const activeWordIndexRef = isSurge ? surgeWordIndexRef : wordIndexRef;
    const isWord = Math.random() > 0.5 && activeWordIndexRef.current < activeWords.length;
    let char: string;
    let powerUp: PowerUp | undefined;

    if (isWord) {
      const powerUpInterval = tutorialEnabled
        ? TUTORIAL_POWER_UP_INTERVAL
        : POWER_UP_INTERVAL;
      if ((activeWordIndexRef.current + 1) % powerUpInterval === 0) {
        const rewardIndex = (activeWordIndexRef.current + 1) / powerUpInterval - 1;
        powerUp = POWER_UPS[rewardIndex % POWER_UPS.length];
      }
      char = activeWords[activeWordIndexRef.current];
      activeWordIndexRef.current += 1;
    } else {
      char = letters[Math.floor(Math.random() * letters.length)];
    }

    if (difficulty === "easy") {
      char = char.toLowerCase();
    }
    const top = getTargetTop(currentElements);

    return {
      char,
      powerUp,
      top,
      typed: false,
      isPaused: false,
      isVisible: true,
      isInputReady: false,
      isFullyVisible: false,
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

  const triggerPulseEffect = () => {
    const affectedIndexes = new Set<number>();
    const gameArea = document.querySelector<HTMLElement>(".gameArea");

    if (gameArea) {
      const gameAreaRect = gameArea.getBoundingClientRect();
      const originX = gameAreaRect.left + PULSE_ORIGIN_X;
      const originY = gameAreaRect.top + gameAreaRect.height / 2;
      const pulseRadius = gameAreaRect.width * PULSE_SCREEN_COVERAGE;

      setPulseWave({
        radius: pulseRadius,
        x: PULSE_ORIGIN_X,
        y: gameAreaRect.height / 2,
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
        if (Math.hypot(closestX - originX, closestY - originY) <= pulseRadius) {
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

  const deployPulse = () => {
    if (pulseCharges === 0 || pulseWave) return;
    setPulseCharges((charges) => charges - 1);
    setPowerUpMessage("PULSE · LOCAL SECTOR CLEARED");
    if (isFxSoundOn) pulseSound(fxVolume);
    triggerPulseEffect();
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
    const surgeMultiplier = surgePhase === "active" ? level.surge?.scoreMultiplier ?? 1 : 1;
    const scoreMultiplier = DIFFICULTIES[difficulty].scoreMultiplier;
    const points = Math.round(
      basePoints * scoreMultiplier * comboMultiplier * overdriveMultiplier * surgeMultiplier
    );

    setCombo(nextCombo);
    setLongestStreak((current) => Math.max(current, nextCombo));
    setLevelScore((current) => current + points);
    setReactorCharge((current) => {
      if (isOverdrive) return current;
      return Math.min(100, current + Math.min(30, 8 + element.char.length * 2));
    });

    if (element.powerUp === "shield") {
      const restoredHealth = Math.min(SHIELD_BOOST_AMOUNT, 100 - health);
      const bufferBoost = SHIELD_BOOST_AMOUNT - restoredHealth;

      if (restoredHealth > 0) {
        setHealth((current) => Math.min(current + restoredHealth, 100));
      }
      if (bufferBoost > 0) {
        const nextBuffer = Math.min(
          shieldBufferRef.current + bufferBoost,
          SHIELD_BUFFER_MAX
        );
        shieldBufferRef.current = nextBuffer;
        setShieldBuffer(nextBuffer);
      }
      setPowerUpMessage(
        bufferBoost > 0
          ? restoredHealth > 0
            ? `SHIELD · FIELD +${restoredHealth} · BUFFER +${bufferBoost}`
            : `SHIELD · BUFFER +${bufferBoost}`
          : "SHIELD · FIELD +10"
      );
      triggerPopEffect(elementIndex);
    } else if (element.powerUp === "freeze") {
      setIsFrozen(true);
      setPowerUpMessage("FREEZE · THREATS FROZEN");
      if (isFxSoundOn) freezeSound(fxVolume);
      triggerPopEffect(elementIndex, false);
    } else if (element.powerUp === "pulse") {
      setPulseCharges((charges) => charges + 1);
      setPowerUpMessage("PULSE CAPTURED · PRESS ENTER TO DEPLOY");
      triggerPopEffect(elementIndex);
      if (tutorialEnabled && !tutorialSkipped && !hasTaughtPulseActivation) {
        setTutorialStage("pulseReady");
      }
    } else {
      triggerPopEffect(elementIndex);
    }
  };

  const triggerShieldCollisionEffect = (absorbedByBuffer = false) => {
    setCollisionFeedback(absorbedByBuffer ? "absorbed" : "damage");
    if (collisionFeedbackTimeoutRef.current) {
      clearTimeout(collisionFeedbackTimeoutRef.current);
    }
    collisionFeedbackTimeoutRef.current = setTimeout(() => {
      setCollisionFeedback(null);
      collisionFeedbackTimeoutRef.current = null;
    }, 500);
  };

  useEffect(() => {
    if (autoSpawnEnabled && !isGameplayPaused) {
      const allElementsInvisible = elements.every((el) => !el.isVisible);

      if (allElementsInvisible) {
        setElements((prevElements) => [
          ...prevElements,
          getRandomElement(prevElements),
        ]);
      }
    }
  }, [elements, autoSpawnEnabled, isGameplayPaused]);

  useEffect(() => {
    if (isGameplayPaused) return;

    const unlockEnteredTargets = () => {
      const gameArea = document.querySelector<HTMLElement>(".gameArea");
      if (!gameArea) return;

      const gameAreaRight = gameArea.getBoundingClientRect().right;
      const inputReadyIndexes = new Set<number>();
      const fullyVisibleIndexes = new Set<number>();

      elementsRef.current.forEach((element, index) => {
        if (
          !element.isVisible ||
          element.hasCollided ||
          element.isPopping ||
          element.isFizzing
        ) return;

        const target = document.querySelector<HTMLElement>(
          `[data-index="${index}"]`
        );
        if (!target) return;
        const targetRect = target.getBoundingClientRect();
        const isFullyVisible = targetRect.right <= gameAreaRight;
        if (!element.isFullyVisible && isFullyVisible) {
          fullyVisibleIndexes.add(index);
        }
        if (
          !element.isInputReady &&
          (tutorialEnabled && tutorialStage === "waiting"
            ? isFullyVisible
            : targetRect.left < gameAreaRight)
        ) inputReadyIndexes.add(index);
      });

      if (inputReadyIndexes.size === 0 && fullyVisibleIndexes.size === 0) return;
      setElements((currentElements) =>
        currentElements.map((element, index) =>
          inputReadyIndexes.has(index) || fullyVisibleIndexes.has(index)
            ? {
                ...element,
                isInputReady:
                  element.isInputReady || inputReadyIndexes.has(index),
                isFullyVisible:
                  element.isFullyVisible || fullyVisibleIndexes.has(index),
              }
            : element
        )
      );
    };

    unlockEnteredTargets();
    const interval = setInterval(unlockEnteredTargets, 16);
    return () => clearInterval(interval);
  }, [elements, isGameplayPaused, tutorialEnabled, tutorialStage]);

  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === "Enter") {
        if (isGameplayPaused || pulseCharges === 0 || pulseWave) return;
        event.preventDefault();
        deployPulse();
        return;
      }

      const tutorialAcceptsTyping =
        tutorialStage === null ||
        tutorialStage === "waiting" ||
        tutorialStage === "match" ||
        tutorialStage === "word";
      if (isPaused || !tutorialAcceptsTyping || event.key.length !== 1) return;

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
              if (tutorialStage === "word") setTutorialStage("briefing");
            } else {
              // Continue typing the word
              setTypedChars(typedChars + 1);
            }
          } else if (targetChar) {
            setMistypedWordIndex(activeWordIndex);
            if (mistypeTimeoutRef.current) {
              clearTimeout(mistypeTimeoutRef.current);
            }
            mistypeTimeoutRef.current = setTimeout(
              () => setMistypedWordIndex(null),
              MISTYPE_FEEDBACK_DURATION
            );
            if (isFxSoundOn) mistypeSound(fxVolume);
          }
        }
      } else {
        for (let index = 0; index < updatedElements.length; index++) {
          const el = updatedElements[index];

          if (typeof el.char === "string") {
            const targetChar = el.char[0];

            // Check if element is marked as popped
            if (el.isPopping) continue;

            if (
              el.isVisible &&
              el.isInputReady &&
              !el.hasCollided &&
              !el.isFizzing &&
              targetChar &&
              event.key === targetChar
            ) {
              matched = true;
              onCorrectKeystrokesChange((prev) => prev + 1);
              if (el.char.length === 1) {
                // Single letter, pop effect and increase score
                completeTarget(el, index, 1);
                if (tutorialStage === "match") setTutorialStage("briefing");
              } else {
                // Start typing a word
                setActiveWordIndex(index);
                setTypedChars(1);
                if (tutorialStage === "match") setTutorialStage("word");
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
  }, [activeWordIndex, combo, typedChars, isOverdrive, isPaused, fxVolume, isFxSoundOn, health, surgePhase, tutorialStage, isGameplayPaused, pulseCharges, pulseWave]);

  useEffect(() => {
    let interval: any;

    if (!isGameplayPaused && !isFrozen) {
      const surgeIntervalMultiplier =
        surgePhase === "active"
          ? level.surge?.spawnIntervalMultiplier[difficulty as Difficulty] ?? 1
          : 1;
      interval = setInterval(() => {
        setElements((prev) => [...prev, getRandomElement(prev)]);
      }, spawnInterval * (isOverdrive ? 1.5 : 1) * surgeIntervalMultiplier);
    }

    return () => clearInterval(interval);
  }, [isGameplayPaused, isFrozen, isOverdrive, difficulty, spawnInterval, surgePhase, selectedLevel]);

  useEffect(() => {
    const checkCollision = () => {
      if (isGameplayPaused) return;
      const gameArea = document.querySelector(".gameArea");

      if (gameArea) {
        const gameAreaRect = gameArea.getBoundingClientRect();
        // Iterate over each game element to check for collision
        elements.forEach((el, index) => {
          if (
            isFrozen ||
            collidedIndexesRef.current.has(index) ||
            el.hasCollided ||
            el.isPopping ||
            !el.isVisible
          ) return;

          const elementRef = document.querySelector(`[data-index="${index}"]`);

          if (elementRef) {
            const elementRect = elementRef.getBoundingClientRect();
            // Check if the element has collided with the GameArea edge
            // Todo - Check if element has been marked as `pop` so we don't collide correct characters
            if (elementRect.left <= gameAreaRect.left + 20) {
              collidedIndexesRef.current.add(index);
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
              const absorbedDamage = Math.min(
                shieldBufferRef.current,
                COLLISION_DAMAGE
              );
              if (absorbedDamage > 0) {
                const nextBuffer = shieldBufferRef.current - absorbedDamage;
                shieldBufferRef.current = nextBuffer;
                setShieldBuffer(nextBuffer);
                setPowerUpMessage("SHIELD BUFFER · IMPACT ABSORBED");
              }
              triggerShieldCollisionEffect(absorbedDamage > 0);
              const remainingDamage = COLLISION_DAMAGE - absorbedDamage;
              if (remainingDamage > 0) {
                setHealth((prevHealth) =>
                  Math.max(prevHealth - remainingDamage, 0)
                );
              }
              // Fizzle the word
              triggerFizzleEffect(index);
            }
          }
        });
      }
    };

    // Match the render cadence so fast targets cannot skip the narrow barrier edge.
    const interval = setInterval(checkCollision, 16);
    return () => clearInterval(interval);
  }, [elements, isFrozen, isGameplayPaused, setHealth, isFxSoundOn, fxVolume]);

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
          element.isInputReady &&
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
  const tutorialFocusIndex =
    tutorialStage === "word"
      ? activeWordIndex
      : tutorialStage === "powerUp"
      ? elements.findIndex(
          (element) =>
            element.isVisible &&
            element.isInputReady &&
            element.powerUp &&
            !seenPowerUps.includes(element.powerUp)
        )
      : tutorialStage === "match"
      ? elements.findIndex(
          (element) =>
            element.isVisible &&
            element.isInputReady &&
            !element.hasCollided &&
            !element.isPopping
        )
      : null;
  const tutorialPowerUp =
    tutorialStage === "powerUp" && tutorialFocusIndex !== null
      ? elements[tutorialFocusIndex]?.powerUp
      : undefined;

  const dismissTutorialStep = () => {
    if (tutorialPowerUp) {
      setSeenPowerUps((seen) => [...seen, tutorialPowerUp]);
    }
    if (tutorialStage === "pulseReady") setHasTaughtPulseActivation(true);
    setTutorialStage(null);
  };

  const skipTutorial = () => {
    setTutorialSkipped(true);
    setTutorialStage(null);
  };

  return (
    <div className={`gameArea${isOverdrive ? " overdrive" : ""}${isFrozen ? " frozen" : ""}${freezePhase === "thawing" ? " thawing" : ""}${surgePhase === "warning" ? " surge-warning" : ""}${surgePhase === "active" ? " core-surge" : ""}${isTutorialPaused ? " tutorial-active" : ""}${collisionFeedback ? ` collision-${collisionFeedback}` : ""}`}>
      {isTutorialPaused && (
        <div className="tutorial-backdrop" aria-hidden="true" />
      )}
      {isTutorialPaused && (
        <section className="tutorial-card" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
          <p className="tutorial-card__eyebrow">Training Station · Guided lesson</p>
          <h2 id="tutorial-title">
            {tutorialStage === "match"
              ? "Follow the flight keyboard"
              : tutorialStage === "word"
              ? "Stay with the word"
              : tutorialStage === "powerUp"
              ? tutorialPowerUp === "pulse"
                ? "PULSE bomb detected"
                : `${tutorialPowerUp?.toUpperCase()} signal detected`
              : tutorialStage === "pulseReady"
                ? "PULSE bomb ready"
              : "Keep the astronaut safe"}
          </h2>
          {tutorialStage === "match" && (
            <p>The gold key matches the first letter of the highlighted target. Press <kbd>{currentChar}</kbd> now.</p>
          )}
          {tutorialStage === "word" && (
            <p>Good lock. Type each gold letter in order. The keyboard always shows the next key.</p>
          )}
          {tutorialStage === "briefing" && (
            <>
              <p>Targets drift toward your astronaut's force field. Clear them before impact, and accurate streaks charge Overdrive for 2× score.</p>
              <button className="tutorial-card__primary" type="button" onClick={dismissTutorialStep}>Continue · <kbd>Enter</kbd></button>
            </>
          )}
          {tutorialStage === "powerUp" && (
            <>
              <p>
                {tutorialPowerUp === "pulse"
                  ? "PULSE collects a pulse bomb that can be saved for overwhelming threats. Finish the glowing word to store it."
                  : seenPowerUps.length === 0
                  ? "Power-ups are activated the same way: finish the glowing word. SHIELD repairs your field or adds buffer armor."
                  : tutorialPowerUp === "freeze"
                  ? "FREEZE stops every moving threat for four seconds."
                  : null}
              </p>
              <button className="tutorial-card__primary" type="button" onClick={dismissTutorialStep}>Type the power-up · <kbd>Enter</kbd></button>
            </>
          )}
          {tutorialStage === "pulseReady" && (
            <>
              <p>Your PULSE bomb is stored in the laser counter beside the force field. Press <kbd>Enter</kbd> to close this lesson, then press <kbd>Enter</kbd> again to activate it and clear nearby threats.</p>
              <button className="tutorial-card__primary" type="button" onClick={dismissTutorialStep}>Got it · <kbd>Enter</kbd></button>
            </>
          )}
          {tutorialStage === "match" && (
            <button className="tutorial-card__skip" type="button" onClick={skipTutorial}>Skip tutorial</button>
          )}
        </section>
      )}
      {surgePhase !== "standard" && (
        <div className={`surge-ambience surge-ambience--${surgePhase}`} aria-hidden="true" />
      )}
      {surgePhase !== "standard" && (
        <div className={`surge-announcement surge-announcement--${surgePhase}`} role="status">
          <strong>{surgePhase === "warning" ? "SURGE INCOMING" : "CORE SURGE"}</strong>
          <span>{surgePhase === "warning" ? "Brace for the final phase" : "1.25× score · target pressure rising"}</span>
        </div>
      )}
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
        <>
          <div
            className="pulse-laser"
            style={{ left: pulseWave.x, top: pulseWave.y }}
            aria-hidden="true"
          />
          <div
            className="pulse-wave"
            style={{
              height: pulseWave.radius * 2,
              left: pulseWave.x,
              top: pulseWave.y,
              width: pulseWave.radius * 2,
            }}
            aria-hidden="true"
          />
        </>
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
              isPaused={isGameplayPaused || isFrozen}
              isVisible={element.isVisible}
              className={`scroll-speed-${scrollSpeed}${
                element.isPopping ? " pop" : element.isFizzing ? " fizzle" : ""
              }${index === tutorialFocusIndex ? " tutorial-focus" : ""}`}
            />
          ) : (
            <Word
              key={index}
              ref={(ref) =>
                ref && ref.setAttribute("data-index", index.toString())
              }
              word={element.char}
              style={{ top: `${element.top}%` }}
              isPaused={isGameplayPaused || isFrozen}
              isActive={index === activeWordIndex}
              powerUp={element.powerUp}
              typedChars={typedChars}
              isVisible={element.isVisible}
              className={`scroll-speed-${scrollSpeed}${
                element.isPopping ? " pop" : element.isFizzing ? " fizzle" : ""
              }${index === mistypedWordIndex ? " mistyped" : ""}${index === tutorialFocusIndex ? " tutorial-focus" : ""}`}
            />
          )
        ) : null
      )}
      <div className={tutorialStage === "match" || tutorialStage === "word" ? "tutorial-keyboard-focus" : ""}>
        <VisualKeyboard nextKey={currentChar} />
      </div>
    </div>
  );
};

export default GameArea;
