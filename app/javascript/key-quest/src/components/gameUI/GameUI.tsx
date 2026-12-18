import { useState, useEffect } from "react";
import { GameArea } from "components/gameArea";
import type { ArcadeState } from "components/gameArea/GameArea";
import { HealthAndScore } from "components/healthAndScore";
import { Person } from "components/person";
import { ScoreCard } from "components/scoreCard";
import { useScoreTracking } from "hooks/useScoreTracking";
import { useGameSettings } from "hooks/useGameSettings";
import levels, { getSurgePhase } from "levels";
import { calculateMissionGrade, MissionGrade } from "missionGrade";

import "./gameUI.sass";

interface GameUIProps {
  isPaused: boolean;
  handlePause: () => void;
  selectedLevel: number;
  handleLevelSelection: () => void;
  handleReplayLevel: () => void;
}

const START_DELAY = 3000;
const INITIAL_ARCADE_STATE: ArcadeState = {
  combo: 0,
  isOverdrive: false,
  longestStreak: 0,
  pulseCharges: 0,
  powerUpMessage: "",
  reactorCharge: 0,
  shieldBuffer: 0,
};

const GameUI: React.FC<GameUIProps> = ({
  isPaused,
  handlePause,
  selectedLevel,
  handleLevelSelection,
  handleReplayLevel,
}) => {
  const { gameSettings } = useGameSettings();
  const { gameScores, updateGameScores } = useScoreTracking();
  const level = levels[selectedLevel];
  const levelTime = level.durationSeconds;

  // Level Settings:
  const [timer, setTimer] = useState(levelTime);
  const [health, setHealth] = useState(100);
  const [isLevelRunning, setIsLevelRunning] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [levelWon, setLevelWon] = useState(false);
  const [levelScore, setLevelScore] = useState(0);
  const [newHighScore, setNewHighScore] = useState(false);
  const [newAllTimeBestScore, setNewAllTimeBestScore] = useState(false);
  const [totalLevelScore, setTotalLevelScore] = useState(0);
  const [totalGameScore, setTotalGameScore] = useState(
    gameScores?.totalScore || 0
  );
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [accuracy, setAccuracy] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [arcadeState, setArcadeState] = useState(INITIAL_ARCADE_STATE);
  const [missionGrade, setMissionGrade] = useState<MissionGrade>("D");
  const [isTutorialPaused, setIsTutorialPaused] = useState(false);
  const [isTutorialSafetyFocused, setIsTutorialSafetyFocused] = useState(false);
  const surgePhase = getSurgePhase(level, timer);
  const missionThemeClass = [
    "mission-theme",
    `mission-theme--${level.theme}`,
    arcadeState.isOverdrive ? "mission-theme--overdrive" : "",
    surgePhase !== "standard" ? `mission-theme--surge-${surgePhase}` : "",
  ].filter(Boolean).join(" ");

  // Start delay before the level begins
  // Todo - Show cute countdown before level starts
  useEffect(() => {
    const startDelay = setTimeout(() => {
      setIsLevelRunning(true);
    }, START_DELAY);

    return () => clearTimeout(startDelay); // Cleanup the timeout if the component unmounts
  }, []);

  const endLevel = () => {
    // Calculate WPM
    const timeElapsed = levelTime - timer;

    // Average 5 letters per word *
    const wordsPerMinute = Math.round(
      (correctKeystrokes / 5) * (60 / timeElapsed)
    );
    setWpm(wordsPerMinute);

    const accuracy = totalKeystrokes
      ? Math.round((correctKeystrokes / totalKeystrokes) * 100)
      : 0;
    setAccuracy(accuracy);
    setMissionGrade(
      calculateMissionGrade(accuracy, arcadeState.longestStreak, levelWon)
    );

    let newScores = { ...gameScores };

    const currentLevelScore = calculateTotalLevelScore(
      wordsPerMinute,
      accuracy,
      levelScore
    );

    setTotalLevelScore(currentLevelScore);

    if (levelWon) {
      if (gameScores!.highestLevelUnlocked <= selectedLevel) {
        newScores.highestLevelUnlocked = selectedLevel + 1;
      }

      const previousLevelScore = gameScores?.levels[selectedLevel];

      if ((previousLevelScore?.topScore ?? 0) < currentLevelScore) {
        // For the level
        setNewHighScore(true);

        newScores.levels![selectedLevel] = {
          topScore: currentLevelScore,
          accuracy: accuracy,
          wpm: wordsPerMinute,
          difficulty: gameSettings!.difficulty,
        };
      }
    }

    // Update total, all time totoal score
    const newTotalScore = totalGameScore + currentLevelScore;
    newScores.totalScore = newTotalScore;

    setTotalGameScore(newTotalScore);

    // Next check if the score is higher than the allTimeBest.score
    if ((gameScores?.allTimeBest?.score ?? 0) < currentLevelScore) {
      newScores.allTimeBest = {
        score: currentLevelScore,
        level: selectedLevel,
        accuracy: accuracy,
        wpm: wordsPerMinute,
        difficulty: gameSettings!.difficulty,
      };

      setNewAllTimeBestScore(true);
    }

    updateGameScores(newScores);
  };

  // Difficulty score multipler already applied to levelScore
  const calculateTotalLevelScore = (
    wpm: number,
    accuracy: number,
    levelScore: number
  ): number => {
    const scaledWpm = wpm * 0.5;
    const accuracyMultiplier = accuracy;
    const baseScore = scaledWpm * accuracyMultiplier;

    const finalScore = Math.round(baseScore + levelScore);

    return finalScore;
  };

  useEffect(() => {
    let timeout: any;

    // Condition for running the timer
    if (isLevelRunning && !isPaused && !isTutorialPaused && timer > 0) {
      timeout = setTimeout(() => {
        setTimer(timer - 1);
      }, 1000);
    }

    // Check for win condition: if the timer hits zero
    if (isLevelRunning && timer <= 0) {
      setLevelWon(true);
      setIsLevelRunning(false);
    }

    // Check for lose condition: if health drops to zero or below
    if (isLevelRunning && health <= 0) {
      setLevelWon(false);
      setIsLevelRunning(false);
    }

    return () => {
      clearTimeout(timeout);
    };
  }, [isLevelRunning, timer, isPaused, isTutorialPaused, health]);

  // New useEffect that triggers endLevel based on levelWon state change
  useEffect(() => {
    if (!isLevelRunning && (timer <= 0 || health <= 0)) {
      endLevel();
      setShowLevelComplete(true);
    }
  }, [levelWon, isLevelRunning, timer, health]);

  // In level pausing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handlePause();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    const countdownInterval = setInterval(() => {
      setCountdown((prevCountdown) => prevCountdown - 1);
    }, 1000);

    return () => clearInterval(countdownInterval);
  }, []);

  return (
    <div className={missionThemeClass} data-level-theme={level.theme}>
      <div className="level-atmosphere" aria-hidden="true" />
      {showLevelComplete ? (
        <div className="mission-summary fade-in">
          <ScoreCard
            accuracy={accuracy}
            handleLevelSelection={handleLevelSelection}
            handleReplayLevel={handleReplayLevel}
            levelImage={level.img}
            levelName={level.name}
            levelScore={totalLevelScore}
            levelWon={levelWon}
            longestStreak={arcadeState.longestStreak}
            missionGrade={missionGrade}
            newHighScore={newHighScore}
            newAllTimeBest={newAllTimeBestScore}
            totalScore={totalGameScore ?? 0}
            wpm={wpm}
          />
        </div>
      ) : (
        <>
          <HealthAndScore
            health={health}
            combo={arcadeState.combo}
            isOverdrive={arcadeState.isOverdrive}
            pulseCharges={arcadeState.pulseCharges}
            powerUpMessage={arcadeState.powerUpMessage}
            reactorCharge={arcadeState.reactorCharge}
            shieldBuffer={arcadeState.shieldBuffer}
            score={levelScore}
            time={timer}
            totalTime={levelTime}
            surgePhase={surgePhase}
            isTutorialFocused={isTutorialSafetyFocused}
          />
          <div className={`gameContainer fade-in${isTutorialSafetyFocused ? " tutorial-safety-focus" : ""}`}>
            {countdown > 0 && (
              <section className="mission-entry fade-in" aria-live="polite">
                <span className="mission-entry__eyebrow">
                  Sector {selectedLevel + 1} · Inbound
                </span>
                <strong>{level.name}</strong>
                <span className="mission-entry__countdown">{countdown}</span>
              </section>
            )}
            <Person />
            <GameArea
              health={health}
              isPaused={isPaused || !isLevelRunning}
              setHealth={setHealth}
              setLevelScore={setLevelScore}
              onTotalKeystrokesChange={setTotalKeystrokes}
              onCorrectKeystrokesChange={setCorrectKeystrokes}
              onArcadeStateChange={setArcadeState}
              selectedLevel={selectedLevel}
              surgePhase={surgePhase}
              tutorialEnabled={selectedLevel === 0}
              onTutorialPauseChange={setIsTutorialPaused}
              onTutorialSafetyFocusChange={setIsTutorialSafetyFocused}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default GameUI;
