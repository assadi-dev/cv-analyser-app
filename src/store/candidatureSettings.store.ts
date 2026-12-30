import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

interface CandidatureSettingsStore {
  /** The sound of an acceptance. */
  isSoundOn: boolean
  setSoundOn: (isSoundOn: boolean) => void
}

/** Kept in this browser: a comfort of the screen, that the API knows nothing of. */
export const useCandidatureSettingsStore = create<CandidatureSettingsStore>()(
  persist(
    (set) => ({
      isSoundOn: true,
      setSoundOn: (isSoundOn) => set({ isSoundOn }),
    }),
    { name: "cv-analyser:candidature-settings", storage: createJSONStorage(() => localStorage) },
  ),
)
