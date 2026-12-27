import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface CandidatureSettingsStore {
  /** Listed first when a candidature is added. */
  favoritePlatforms: string[]
  /** The sound of an acceptance. */
  isSoundOn: boolean
  setFavoritePlatforms: (platforms: string[]) => void
  setSoundOn: (isSoundOn: boolean) => void
}

/** Kept in this browser: a comfort of the screen, that the API knows nothing of. */
export const useCandidatureSettingsStore = create<CandidatureSettingsStore>()(
  persist(
    (set) => ({
      favoritePlatforms: [],
      isSoundOn: true,
      setFavoritePlatforms: (favoritePlatforms) => set({ favoritePlatforms }),
      setSoundOn: (isSoundOn) => set({ isSoundOn }),
    }),
    { name: "cv-analyser:candidature-settings", storage: createJSONStorage(() => localStorage) },
  ),
)
