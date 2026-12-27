export const SECTIONS = ["profile", "cvs", "ai", "applications", "account"] as const

export type SettingsSectionId = (typeof SECTIONS)[number]

/** The sections holding changes that were not saved. */
export type UnsavedSections = Partial<Record<SettingsSectionId, boolean>>
