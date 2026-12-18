import { useState } from "react";
import Button from "@mui/material/Button";
import { Audio } from "components/audio";
import { DifficultySelection } from "components/difficultySelection";
import { LevelSelection } from "components/levelSelection";
import { Loading } from "components/loading";
import { GameUI } from "components/gameUI";
import { PauseMenu } from "components/pauseMenu";
import { useGameSettings } from "hooks/useGameSettings";
import { useSoundSettings } from "hooks/useSoundSettings";
import { useScoreTracking } from "hooks/useScoreTracking";
import MenuIcon from "@mui/icons-material/Menu";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import Logo from "assets/logo.png";

import "./App.sass";

const theme = createTheme({
  palette: {
    primary: {
      main: "#10a0df",
      contrastText: "#fff",
    },
    secondary: {
      main: "#1cd0f9",
    },
    error: {
      main: "#ff786a",
    },
    background: {
      default: "#fff",
    },
    text: {
      primary: "#fff",
    },
  },
});

enum GamePhase {
  StartScreen,
  DifficultySelection,
  LevelSelection,
  GameUI,
}

const App: React.FC = () => {
  const { isSettingsLoading } = useGameSettings();
  const { soundSettings, isSoundSettingsLoading, updateSoundSettings } =
    useSoundSettings();
  const { isScoresLoading } = useScoreTracking();

  const loading = isSoundSettingsLoading || isScoresLoading;

  // Game Settings
  const [currentPhase, setCurrentPhase] = useState<GamePhase>(
    GamePhase.StartScreen
  );
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<number>(0);
  const [levelRunId, setLevelRunId] = useState(0);

  const goToDifficultySelection = () =>
    setCurrentPhase(GamePhase.DifficultySelection);
  const goToLevelSelection = () => setCurrentPhase(GamePhase.LevelSelection);
  const startLevel = () => {
    updateSoundSettings({ ...soundSettings, isMusicPlaying: true });
    setIsGameStarted(true);
    setCurrentPhase(GamePhase.GameUI);
  };

  const handleLevelChange = (levelIndex: number) => {
    setSelectedLevel(levelIndex);
  };

  const handlePause = () => {
    setIsPaused((paused) => !paused);
  };

  const restartLevel = () => {
    setIsPaused(false);
    setLevelRunId((runId) => runId + 1);
  };

  const quitLevel = () => {
    setIsPaused(false);
    goToLevelSelection();
  };

  return (
    <ThemeProvider theme={theme}>
      <div className="App">
        {loading ? (
          <Loading />
        ) : (
          <div
            className={`App-content${
              currentPhase === GamePhase.GameUI ? " game-active" : ""
            }`}
          >
            {currentPhase === GamePhase.GameUI && (
              <MenuIcon onClick={handlePause} id="menu-icon" />
            )}
            {isGameStarted && <Audio />}
            {isPaused && (
              <div className="show-pause-menu">
                <PauseMenu
                  handlePause={handlePause}
                  handleQuit={quitLevel}
                  handleRestart={restartLevel}
                />
              </div>
            )}
            {currentPhase === GamePhase.StartScreen && (
              <main className="start-screen fade-in">
                <p className="screen-eyebrow">Deep-space typing adventure</p>
                <img src={Logo} className="logo bob" alt="Key Quest" />
                <p className="start-screen__intro">
                  Defend your ship, master the keyboard, and chart a course
                  through the galaxy.
                </p>
                <Button
                  variant="contained"
                  size="large"
                  onClick={goToDifficultySelection}
                >
                  Begin mission&nbsp; →
                </Button>
              </main>
            )}
            {currentPhase === GamePhase.DifficultySelection && (
              <DifficultySelection
                handleNext={goToLevelSelection}
                buttonText="Next"
              />
            )}
            {currentPhase === GamePhase.LevelSelection && (
              <LevelSelection
                selectedLevel={selectedLevel}
                handleLevelChange={handleLevelChange}
                handleStartLevel={startLevel}
              />
            )}
            {currentPhase === GamePhase.GameUI && (
              <GameUI
                key={`${selectedLevel}-${levelRunId}`}
                isPaused={isPaused}
                handlePause={handlePause}
                selectedLevel={selectedLevel}
                handleLevelSelection={goToLevelSelection}
                handleReplayLevel={restartLevel}
              />
            )}
          </div>
        )}
      </div>
    </ThemeProvider>
  );
};

export default App;
