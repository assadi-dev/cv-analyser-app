export const SECTIONS = ["profile", "cvs", "ai", "applications", "account", "about"] as const

export type SettingsSectionId = (typeof SECTIONS)[number]

/** The sections holding changes that were not saved. */
export type UnsavedSections = Partial<Record<SettingsSectionId, boolean>>
