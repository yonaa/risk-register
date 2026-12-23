import { registerState } from '@/entities/risk'

const UNIT_TYPE_LABELS: Record<string, string> = {
  company: 'Company|Perusahaan',
  directorate: 'Directorate|Direktorat',
  department: 'Department|Departemen',
  section: 'Section|Seksi',
}

/** Child unit type that can be added under each unit type. */
export const NEXT_UNIT_TYPE: Record<string, string> = {
  company: 'directorate',
  directorate: 'department',
  department: 'section',
}

/** Unit type label in the current language. */
export function unitTypeLabel(unitType: string) {
  const languageIndex = registerState.lang === 'id' ? 1 : 0

  return UNIT_TYPE_LABELS[unitType].split('|')[languageIndex]
}

/** Picks the English or Indonesian text for the current language. */
export function pickLanguage(englishText: string, indonesianText: string) {
  return registerState.lang === 'id' ? indonesianText : englishText
}
