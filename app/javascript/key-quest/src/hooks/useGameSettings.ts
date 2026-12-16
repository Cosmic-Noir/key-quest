import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import DIFFICULTIES from 'difficulties';

export type GameSettings = {
  difficulty: string;
  autoSpawnEnabled: boolean;
  spawnInterval: number;
  scrollSpeed: number;
  description: string;
};

const LOCAL_STORAGE_KEY = 'gameSettings';
const defaultGameSettings: GameSettings = DIFFICULTIES.easy;
const LEGACY_DEFAULTS: Record<string, Pick<GameSettings, 'autoSpawnEnabled' | 'spawnInterval' | 'scrollSpeed'>> = {
  easy: { autoSpawnEnabled: false, spawnInterval: 1500, scrollSpeed: 11 },
  medium: { autoSpawnEnabled: true, spawnInterval: 1000, scrollSpeed: 8 },
  hard: { autoSpawnEnabled: true, spawnInterval: 500, scrollSpeed: 5 },
};

export const migrateDefaultGameSettings = (settings: GameSettings): GameSettings => {
  const legacyDefault = LEGACY_DEFAULTS[settings.difficulty];
  if (
    legacyDefault &&
    settings.autoSpawnEnabled === legacyDefault.autoSpawnEnabled &&
    settings.spawnInterval === legacyDefault.spawnInterval &&
    settings.scrollSpeed === legacyDefault.scrollSpeed
  ) {
    return DIFFICULTIES[settings.difficulty] as GameSettings;
  }
  return settings;
};

// Fetch settings from localStorage
const fetchGameSettings = async (): Promise<GameSettings> => {
  const storedSettings = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!storedSettings) return defaultGameSettings;

  const settings = JSON.parse(storedSettings) as GameSettings;
  const migratedSettings = migrateDefaultGameSettings(settings);
  if (migratedSettings !== settings) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(migratedSettings));
  }
  return migratedSettings;
};

// Update settings in localStorage
const updateGameSettingsInStorage = async (
  newSettings: Partial<GameSettings>
): Promise<GameSettings> => {
  const currentSettings = await fetchGameSettings();
  const updatedSettings = { ...currentSettings, ...newSettings };
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedSettings));
  return updatedSettings;
};

export const useGameSettings = () => {
  const queryClient = useQueryClient();

  const {
    data: gameSettings = defaultGameSettings, // Ensure fallback in case of undefined
    isLoading: isSettingsLoading,
    error: settingsError, // Capture any errors
  } = useQuery<GameSettings, Error>({
    queryKey: [LOCAL_STORAGE_KEY],
    queryFn: fetchGameSettings,
    // Handle stale data – could help if your UI is showing stale results
    staleTime: 1000 * 60 * 5, // Optional: Cache results for 5 mins
  });

  const {
    mutate: updateGameSettings,
    isSuccess: updateSuccess,
  } = useMutation<
    GameSettings,
    Error,
    Partial<GameSettings>,
    unknown
    >(
    {
      mutationFn: updateGameSettingsInStorage,
      onSuccess: (newSettings) => {
        queryClient.setQueryData<GameSettings>([LOCAL_STORAGE_KEY], newSettings); 
        queryClient.invalidateQueries({ queryKey: [LOCAL_STORAGE_KEY] }); // Ensure re-fetch
      },
    }
  );

  return {
    gameSettings,
    updateGameSettings,
    updateSuccess,
    isSettingsLoading,
    settingsError,
  };
};
