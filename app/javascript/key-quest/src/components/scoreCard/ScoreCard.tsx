import React from "react";

import "./scoreCard.sass";
import type { MissionGrade } from "missionGrade";

// Define the types for the props
interface ScoreCardProps {
  accuracy: number;
  handleLevelSelection: () => void;
  handleReplayLevel: () => void;
  levelImage: string;
  levelName: string;
  levelScore: number;
  levelWon: boolean;
  longestStreak: number;
  missionGrade: MissionGrade;
  newAllTimeBest: boolean;
  newHighScore: boolean;
  totalScore: number;
  wpm: number;
}

const ScoreCard: React.FC<ScoreCardProps> = ({
  accuracy,
  handleLevelSelection,
  handleReplayLevel,
  levelImage,
  levelName,
  levelScore,
  levelWon,
  longestStreak,
  missionGrade,
  newAllTimeBest,
  newHighScore,
  totalScore,
  wpm,
}) => {
  const outcome = levelWon ? "success" : "failure";

  return (
    <section className={`score-card score-card--${outcome}`}>
      <div className="score-card__art" aria-hidden="true">
        <div className="score-card__orbit" />
        <img src={levelImage} alt="" />
      </div>

      <div className="score-card__content">
        <p className="score-card__eyebrow">
          {levelWon ? "Mission complete" : "Mission interrupted"}
        </p>
        <h1>{levelWon ? "Sector secured" : "Force field collapsed"}</h1>
        <p className="score-card__level">{levelName}</p>
        <div className={`score-card__grade score-card__grade--${missionGrade}`}>
          <span>Mission grade</span>
          <strong>{missionGrade}</strong>
        </div>

        {(newAllTimeBest || newHighScore) && (
          <div className="score-card__awards" aria-label="New records">
            {newAllTimeBest && <span>★ All-time best</span>}
            {newHighScore && <span>✦ New level record</span>}
          </div>
        )}

        <div className="score-card__stats">
          <div>
            <span>Total score</span>
            <strong>{totalScore.toLocaleString()}</strong>
          </div>
          <div>
            <span>Mission score</span>
            <strong>{levelScore.toLocaleString()}</strong>
          </div>
          <div>
            <span>Accuracy</span>
            <strong>{accuracy}%</strong>
          </div>
          <div>
            <span>Speed</span>
            <strong>{wpm} <small>WPM</small></strong>
          </div>
          <div>
            <span>Longest combo</span>
            <strong>{longestStreak}×</strong>
          </div>
        </div>

        <div className="score-card__actions">
          <button className="score-card__action" onClick={handleReplayLevel}>
            Replay level <span aria-hidden="true">↻</span>
          </button>
          <button
            className="score-card__action score-card__action--secondary"
            onClick={handleLevelSelection}
          >
            Select another level <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </section>
  );
};

export default ScoreCard;
