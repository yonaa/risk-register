export interface ExcelSectionDefinition {
  anchor: string
  /** Colour token of the section tint and dot. */
  color: string
  /** "English|Indonesia", read with pickLanguage(). */
  label: string
}

/** Sections of the Excel risk popup, in input order. */
export const EXCEL_SECTIONS: ExcelSectionDefinition[] = [
  { anchor: 'xi', color: 'var(--sec-grey)', label: 'Risk identification|Identifikasi risiko' },
  { anchor: 'xa', color: 'var(--sec-teal)', label: 'Risk analysis · inherent|Analisis risiko · inheren' },
  { anchor: 'xo', color: 'var(--sec-indigo)', label: 'Risk owner|Pemilik risiko' },
  { anchor: 'xe', color: 'var(--sec-purple)', label: 'Evaluation & treatment plan|Evaluasi & rencana penanganan' },
  { anchor: 'xr', color: 'var(--sec-blue)', label: 'Risk analysis · residual|Analisis risiko · residual' },
  { anchor: 'xk', color: 'var(--sec-pink)', label: 'Review|Kajian' },
]
