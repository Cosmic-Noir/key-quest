import React from "react";
import Button from "@mui/material/Button";
import { useGameSettings } from "hooks/useGameSettings";
import { AdvancedSettings } from "components/advancedSettings";
import DIFFICULTIES from "difficulties";
import { DifficultyOption } from "components/difficultyOption";

import "./difficultySelection.sass";

interface DifficultySelectionProps {
  handleNext?: () => void;
  buttonText?: string;
}

const DifficultySelection: React.FC<DifficultySelectionProps> = ({
  handleNext,
  buttonText,
}) => {
  const { gameSettings, updateGameSettings } = useGameSettings();
  const {
    difficulty,
    autoSpawnEnabled,
    spawnInterval,
    scrollSpeed,
    description,
  } = gameSettings!;

  // Difficulty selection overrides other settings with defaults
  const handleDifficultyChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const newDifficulty: string = event.target.value;
    updateGameSettings(DIFFICULTIES[newDifficulty]);
  };

  const handleAutoSpawnChange = (value: boolean) => {
    updateGameSettings({ ...gameSettings, autoSpawnEnabled: value });
  };

  const handleScrollSpeedChange = (value: number) => {
    updateGameSettings({ ...gameSettings, scrollSpeed: value });
  };

  const handleSpawnIntervalChange = (value: number) => {
    updateGameSettings({ ...gameSettings, spawnInterval: value });
  };

  const { scoreMultiplier } = DIFFICULTIES[difficulty];

  return (
    <main className="difficulty-selection mission-panel fade-in">
      <header className="screen-heading">
        <p className="screen-eyebrow">Flight configuration</p>
        <h1>Choose your rank</h1>
        <p>Set the pace of your journey. You can fine-tune it at any time.</p>
      </header>
      <div className="difficulties-container">
        {Object.entries(DIFFICULTIES).map(([key, { label, img }]) => (
          <DifficultyOption
            checked={difficulty === key}
            id={key}
            imageSrc={img}
            key={key}
            label={label}
            name="difficulty"
            onChange={handleDifficultyChange}
          />
        ))}
      </div>
      <div className="difficulty-selection__score-multiplier">
        Mission reward <strong>×{scoreMultiplier}</strong>
      </div>
      <div className="difficulty-description">
        {description}
      </div>
      <AdvancedSettings
        autoSpawnEnabled={autoSpawnEnabled}
        handleAutoSpawnChange={handleAutoSpawnChange}
        scrollSpeed={scrollSpeed}
        handleScrollSpeedChange={handleScrollSpeedChange}
        spawnInterval={spawnInterval}
        handleSpawnIntervalChange={handleSpawnIntervalChange}
      />
      {handleNext && buttonText && (
        <Button
          variant="contained"
          size="large"
          className="difficulty-selection__button fade-in"
          onClick={handleNext}
        >
          {buttonText}
        </Button>
      )}
    </main>
  );
};

export default DifficultySelection;
