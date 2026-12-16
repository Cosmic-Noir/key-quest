import classNames from "classnames";

import "./level.sass";

// Assuming Level has a name and an img property
interface Level {
  name: string;
  img: string; // URL to the image
}

interface LevelProps {
  level: Level;
  index: number;
  selectedLevel: number;
  handleLevelChange: (index: number) => void;
  locked: boolean;
}

const Level: React.FC<LevelProps> = ({
  level,
  index,
  selectedLevel,
  handleLevelChange,
  locked,
}) => {
  const isSelected = selectedLevel === index;

  return (
    <label
      htmlFor={`level-${index}`}
      className={classNames("level-container", {
        active: isSelected,
        locked,
      })}
    >
      <input
        type="radio"
        id={`level-${index}`}
        name="level"
        value={index}
        checked={isSelected}
        disabled={locked}
        onChange={() => handleLevelChange(index)}
      />
      <img
        src={level.img}
        alt={level.name}
        className={classNames("level-image", {
          bob: isSelected,
        })}
      />
      <span className="level-container__status">
        {locked
          ? "Locked · Clear prior sector"
          : isSelected
            ? "Destination selected"
            : `Sector ${index + 1}`}
      </span>
      <span className="level-container__name">{level.name}</span>
    </label>
  );
};

export default Level;
