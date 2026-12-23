export interface ExcelSectionDefinition {
  anchor: string
  background: string
  color: string
  /** "English|Indonesia", read with pickLanguage(). */
  label: string
}

/** Sections of the Excel risk popup, in input order. */
export const EXCEL_SECTIONS: ExcelSectionDefinition[] = [
  { anchor: 'xi', background: '#d4d4d8', color: '#1b2433', label: 'Risk identification|Identifikasi risiko' },
  { anchor: 'xa', background: '#c2410c', color: '#fff', label: 'Risk analysis · inherent|Analisis risiko · inheren' },
  { anchor: 'xo', background: '#a5b4fc', color: '#0d2233', label: 'Risk owner|Pemilik risiko' },
  { anchor: 'xe', background: '#fdba74', color: '#2b2205', label: 'Evaluation & treatment plan|Evaluasi & rencana penanganan' },
  { anchor: 'xr', background: '#86efac', color: '#0c2410', label: 'Risk analysis · residual|Analisis risiko · residual' },
  { anchor: 'xk', background: '#a1a1aa', color: '#14181c', label: 'Review|Kajian' },
]
