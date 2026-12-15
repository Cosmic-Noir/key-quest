import React from "react";
import classNames from "classnames";

import "./difficultyOption.sass";

interface DifficultyOptionProps {
  id: string;
  name: string;
  label: string;
  imageSrc: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  checked: boolean;
}

const DifficultyOption: React.FC<DifficultyOptionProps> = ({
  id,
  name,
  label,
  imageSrc,
  onChange,
  checked,
}) => {
  return (
    <div
      className={classNames("difficulty-container", { active: checked })}
      onClick={() =>
        onChange({
          target: { value: id },
        } as React.ChangeEvent<HTMLInputElement>)
      }
    >
      <img
        src={imageSrc}
        alt=""
        className={classNames("difficulty-image", {
          bob: checked,
        })}
      />
      <input
        type="radio"
        id={id}
        name={name}
        value={id}
        checked={checked}
        onChange={onChange}
      />
      <span className="difficulty-container__status">
        {checked ? "Selected rank" : "Crew rank"}
      </span>
      <label htmlFor={id}>
        {label}
      </label>
    </div>
  );
};

export default DifficultyOption;
