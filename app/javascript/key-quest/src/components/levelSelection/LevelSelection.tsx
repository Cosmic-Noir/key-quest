import Button from "@mui/material/Button";
import { Level } from "components/level";
import { useScoreTracking } from "hooks/useScoreTracking";
import levels from "levels";

import "./levelSelection.sass";

interface LevelSelectionProps {
  selectedLevel: number;
  handleLevelChange: (levelIndex: number) => void;
  handleStartLevel: () => void;
}

const LevelSelection: React.FC<LevelSelectionProps> = ({
  selectedLevel,
  handleLevelChange,
  handleStartLevel,
}) => {
  const { gameScores, isScoresLoading } = useScoreTracking();

  return (
    <main className="levels mission-panel fade-in">
      {isScoresLoading ? (
        <div></div>
      ) : (
        <>
          <header className="screen-heading">
            <p className="screen-eyebrow">Mission control</p>
            <h1>Select your destination</h1>
            <p>Each sector tests a different part of your keyboard command.</p>
          </header>
          <div className="levels-container">
            {levels.map((level, index) => (
              <Level
                index={index}
                level={level}
                selectedLevel={selectedLevel}
                handleLevelChange={() => handleLevelChange(index)}
                key={index}
                locked={index > gameScores!.highestLevelUnlocked}
              />
            ))}
          </div>
          <Button variant="contained" size="large" onClick={handleStartLevel}>
            Start Level
          </Button>
        </>
      )}
    </main>
  );
};

export default LevelSelection;
