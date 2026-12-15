import React from "react";
import "./healthAndScore.sass";

interface HealthAndScoreProps {
  health: number;
  score: number;
  time: number;
  totalTime: number;
}

const HealthAndScore: React.FC<HealthAndScoreProps> = ({
  health,
  score,
  time,
  totalTime,
}) => {
  const timerCircumference = 2 * Math.PI * 34;
  const timerOffset = timerCircumference * (1 - time / totalTime);
  const formattedTime = `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(
    time % 60
  ).padStart(2, "0")}`;

  return (
    <div className="healthAndScore fade-in">
      <section className="hudMetric lifeSupport">
        <span className="hudLabel">Life support</span>
        <strong>{health}%</strong>
        <div
          className="healthBarTrack"
          role="progressbar"
          aria-label="Life"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={health}
        >
          <div className="healthBar" style={{ width: `${health}%` }}></div>
        </div>
      </section>
      <section className="hudMetric scoreMetric">
        <span className="hudLabel">Score</span>
        <strong>{score}</strong>
      </section>
      <section className="hudMetric timeMetric">
        <div className="timeRing">
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle className="timeTrack" cx="40" cy="40" r="34" />
            <circle
              className="timeProgress"
              cx="40"
              cy="40"
              r="34"
              strokeDasharray={timerCircumference}
              strokeDashoffset={timerOffset}
            />
          </svg>
          <strong>{formattedTime}</strong>
        </div>
        <span className="hudLabel">Time left</span>
      </section>
    </div>
  );
};

export default HealthAndScore;
