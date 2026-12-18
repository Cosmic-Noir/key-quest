import React, { forwardRef } from "react";
import "./word.sass";
import { Letter } from "components/letter";
import classNames from "classnames";

interface WordProps {
  className?: string;
  isActive: boolean;
  isPaused: boolean;
  isVisible?: boolean;
  powerUp?: "shield" | "freeze" | "pulse";
  style: React.CSSProperties;
  typedChars: number;
  word: string;
}

const Word = forwardRef<HTMLDivElement, WordProps>(
  (
    {
      className,
      isActive,
      isPaused,
      isVisible,
      powerUp,
      typedChars,
      style,
      word,
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={classNames(`word ${className}`, {
          active: isActive,
          paused: isPaused,
          [`power-up--${powerUp}`]: powerUp,
        })}
        style={style}
      >
        {powerUp && (
          <span
            className="word__power-up"
            aria-label={
              powerUp === "shield"
                ? "Shield power-up restores 10 force field or buffer points"
                : powerUp === "freeze"
                ? "Freeze power-up stops threats for 4 seconds"
                : "Pulse power-up stores a shot; press Enter to clear threats near the force field"
            }
          >
            {powerUp === "shield" ? "SHIELD +10" : powerUp.toUpperCase()}
          </span>
        )}
        {word.split("").map((char, index) => (
          <Letter
            key={index}
            letter={char}
            isInWord={true}
            isHighlighted={isActive && index === typedChars}
            isPaused={isPaused}
            isVisible={isVisible}
            isTypedInWord={isActive && index < typedChars}
          />
        ))}
      </div>
    );
  }
);

export default Word;
