/** True when a consolidation row's inherent score is above its appetite (per-risk target or category). */
export function isAboveAppetite(row: any) {
  return row.si > row.app
}

/** Sum of one numeric field over holding rows. */
export function sumField(rows: any[], fieldName: string) {
  return rows.reduce((total, row) => total + row[fieldName], 0)
}

/** Rounded percentage label, or a dash when the base is zero. */
export function formatPercent(part: number, base: number) {
  return base ? Math.round(part / base * 100) + '%' : '—'
}

/** Average treatment progress (rounded %) over holding rows. */
export function averageProgress(rows: any[]) {
  return Math.round(sumField(rows, 'pg') / (rows.length || 1))
}
