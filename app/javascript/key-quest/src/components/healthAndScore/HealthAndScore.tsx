import React from "react";
import type { SurgePhase } from "levels";
import "./healthAndScore.sass";

interface HealthAndScoreProps {
  combo: number;
  health: number;
  isOverdrive: boolean;
  pulseCharges: number;
  powerUpMessage: string;
  reactorCharge: number;
  score: number;
  shieldBuffer: number;
  time: number;
  totalTime: number;
  surgePhase: SurgePhase;
  isTutorialFocused?: boolean;
}

const HealthAndScore: React.FC<HealthAndScoreProps> = ({
  health,
  combo,
  isOverdrive,
  pulseCharges,
  powerUpMessage,
  reactorCharge,
  score,
  shieldBuffer,
  time,
  totalTime,
  surgePhase,
  isTutorialFocused = false,
}) => {
  const timerCircumference = 2 * Math.PI * 34;
  const timerOffset = timerCircumference * (1 - time / totalTime);
  const formattedTime = `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(
    time % 60
  ).padStart(2, "0")}`;

  return (
    <div className={`healthAndScore fade-in${isTutorialFocused ? " tutorial-force-field-focus" : ""}`}>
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
        {pulseCharges > 0 && (
          <div
            className="pulseInventory"
            role="status"
            aria-label={`${pulseCharges} stored pulse ${pulseCharges === 1 ? "shot" : "shots"}. Press Enter to deploy.`}
          >
            <span className="pulseInventory__icon" aria-hidden="true" />
            <span className="pulseInventory__label">PULSE bomb</span>
            <span className="pulseInventory__count">×{pulseCharges}</span>
            <kbd>Enter</kbd>
          </div>
        )}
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
      <section className={`hudMetric timeMetric${surgePhase !== "standard" ? ` timeMetric--${surgePhase}` : ""}`}>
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
        <span className="hudLabel">
          {surgePhase === "active"
            ? "Core Surge · 1.25×"
            : surgePhase === "warning"
              ? "Surge incoming"
              : "Time left"}
        </span>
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
