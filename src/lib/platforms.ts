export const PLATFORMS = [
  "LinkedIn",
  "Indeed",
  "France Travail",
  "Collective",
  "Welcome to the Jungle",
  "Monster",
  "JobTeaser",
] as const

const OTHER = "Autre"

/** Where a candidature can come from: the favorites first, the rest in the usual order. */
export function platformChoices(favorites: readonly string[]): string[] {
  const isFavorite = (platform: string) => favorites.includes(platform)
  return [...PLATFORMS.filter(isFavorite), ...PLATFORMS.filter((platform) => !isFavorite(platform)), OTHER]
}
