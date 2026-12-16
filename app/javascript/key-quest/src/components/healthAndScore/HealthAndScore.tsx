import React from "react";
import "./healthAndScore.sass";

interface HealthAndScoreProps {
  combo: number;
  health: number;
  isOverdrive: boolean;
  powerUpMessage: string;
  reactorCharge: number;
  score: number;
  shieldBuffer: number;
  time: number;
  totalTime: number;
}

const HealthAndScore: React.FC<HealthAndScoreProps> = ({
  health,
  combo,
  isOverdrive,
  powerUpMessage,
  reactorCharge,
  score,
  shieldBuffer,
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
        <span className="hudLabel">Force field</span>
        <strong>{health}%</strong>
        {shieldBuffer > 0 && (
          <span className="shieldBufferReadout">+{shieldBuffer} buffer</span>
        )}
        <div
          className="healthBarTrack"
          role="progressbar"
          aria-label="Force field"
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
        <span className={`comboReadout${combo >= 5 ? " comboReadout--hot" : ""}`}>
          {combo > 1 ? `${combo}× combo` : "Build your combo"}
        </span>
        <div
          className={`reactorTrack${isOverdrive ? " reactorTrack--overdrive" : ""}`}
          role="progressbar"
          aria-label="Combo reactor"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={isOverdrive ? 100 : reactorCharge}
        >
          <div
            className="reactorCharge"
            style={{ width: `${isOverdrive ? 100 : reactorCharge}%` }}
          />
        </div>
        <span className="reactorLabel">
          {isOverdrive ? "Overdrive · 2× score" : "Combo reactor"}
        </span>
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
      {powerUpMessage && (
        <div className="powerUpMessage" role="status">
          {powerUpMessage}
        </div>
      )}
    </div>
  );
};

export default HealthAndScore;
