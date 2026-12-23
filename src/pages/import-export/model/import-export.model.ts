import {
  registerState,
  translate,
  localize,
  PROBABILITY_RANGES,
  probabilityLevel,
  rupiahLevel,
  formatRupiahShort,
  rupiahRangeText,
  probabilityMidpoint,
  rupiahMidpoint,
  createRisk,
  createAction,
  splitNumbered,
  riskUnits,
} from '@/entities/risk'

export interface ImportPreview {
  all: any[]
  ok: any[]
}

/** Header prefixes (export column titles) for each imported field. */
const COLUMN_PREFIXES: Record<string, string> = {
  code: 'Code',
  ev: 'Risk event',
  ca: 'Causes',
  P: 'Likelihood level',
  I: 'Impact level',
  pp: 'Likelihood %',
  rp: 'Money impact',
  u: 'Unit',
  indicators: 'Indicators',
  controls: 'Controls',
  treatments: 'Actions',
}

const isIndonesian = () => registerState.lang === 'id'

function detectSeparator(headerLine: string) {
  if (headerLine.includes('\t')) {
    return '\t'
  }

  return headerLine.includes(';') ? ';' : ','
}

function validateRow(row: any): string {
  if (!row.code) {
    return 'Kode kosong / code missing'
  }

  if (registerState.risks.some((risk: any) => risk.code === row.code)) {
    return isIndonesian() ? 'Kode sudah ada' : 'Code already exists'
  }

  if (!(row.P >= 1 && row.P <= 5 && row.I >= 1 && row.I <= 5)) {
    return 'P/I 1–5'
  }

  if (!row.ev) {
    return isIndonesian() ? 'Kejadian kosong' : 'Event missing'
  }

  if (row.pp && probabilityLevel(row.pp) !== row.P) {
    return translate('rejP', {
      v: row.pp,
      k: probabilityLevel(row.pp),
      a: PROBABILITY_RANGES[row.P - 1][0],
      b: PROBABILITY_RANGES[row.P - 1][1],
    })
  }

  if (row.rp && rupiahLevel(row.rp) !== row.I) {
    return translate('rejRp', {
      v: formatRupiahShort(row.rp),
      k: rupiahLevel(row.rp),
      a: rupiahRangeText(row.I),
    })
  }

  return ''
}

/** Parses pasted TSV/CSV (export layout) and marks each row OK or with an error. */
export function parseImport(text: string): ImportPreview {
  const lines = text.split(/\r?\n/).filter((line) => line.trim())

  if (lines.length < 2) {
    const error = isIndonesian() ? 'Minimal baris judul + 1 baris data' : 'Need a header row and at least 1 data row'

    return { all: [{ code: '—', err: error }], ok: [] }
  }

  const separator = detectSeparator(lines[0])
  const splitCells = (line: string) => line.split(separator).map((cell) => cell.replace(/^"|"$/g, '').trim())
  const headers = splitCells(lines[0])

  const columnIndex: Record<string, number> = {}

  for (const [field, prefix] of Object.entries(COLUMN_PREFIXES)) {
    columnIndex[field] = headers.findIndex((header) => header.toLowerCase().startsWith(prefix.toLowerCase()))
  }

  const all = lines.slice(1).map((line) => {
    const cells = splitCells(line)
    const cellOf = (field: string) => (columnIndex[field] >= 0 ? cells[columnIndex[field]] : '')

    const row: any = {
      code: cellOf('code'),
      ev: cellOf('ev'),
      ca: splitNumbered(cellOf('ca')),
      P: parseInt(cellOf('P')),
      I: parseInt(cellOf('I')),
      pp: parseFloat(cellOf('pp')),
      rp: parseFloat(String(cellOf('rp')).replace(/[^\d.]/g, '')),
      u: cellOf('u'),
      indicators: splitNumbered(cellOf('indicators')),
      controls: splitNumbered(cellOf('controls')),
      treatments: splitNumbered(cellOf('treatments')),
    }

    if (row.pp <= 1) {
      row.pp = Math.round(row.pp * 100)
    }

    row.err = validateRow(row)

    return row
  })

  return { all, ok: all.filter((row) => !row.err) }
}

/** Control id for an imported control name: the existing control with that name, else a new one. */
function controlIdFor(controlName: string) {
  const existing = registerState.ctrls.find((control: any) => localize(control.n) === controlName)

  if (existing) {
    return existing.id
  }

  let number = registerState.ctrls.length + 1

  while (registerState.ctrls.some((control: any) => control.id === 'C' + number)) {
    number++
  }

  registerState.ctrls.push({ id: 'C' + number, n: controlName, t: 'Preventive', e: 'Adequate' })

  return 'C' + number
}

/** Adds every valid preview row to the register as a Draft risk; numbered cells become list items. */
export function importRows(rows: any[]) {
  for (const row of rows) {
    const unitId = registerState.org.find((orgUnit: any) => localize(orgUnit.n) === row.u || orgUnit.id === row.u)?.id || riskUnits()[0].id
    const objectiveId = registerState.objs.find((objective: any) => objective.u === unitId)?.id || registerState.objs[0].id
    const rupiahImpact = row.rp || rupiahMidpoint(row.I)
    const probabilityPercent = row.pp || probabilityMidpoint(row.P)
    const emptyKri = { n: '', t: 0, u: '', d: 'up' }
    const actions = row.treatments.map((treatmentName: string) => createAction(
      treatmentName,
      '',
      0,
      registerState.period + 1,
      12,
      Array.from({ length: 12 }, (_unused, monthIndex) => (monthIndex >= registerState.period ? 1 : 0)),
      Array(12).fill(0),
    ))

    const risk: any = createRisk(
      row.code,
      unitId,
      objectiveId,
      'Threat',
      'ops',
      row.ev,
      row.ca,
      '',
      emptyKri,
      registerState.ctrls[0]?.id ?? null,
      row.P,
      { fin: row.I },
      probabilityPercent,
      rupiahImpact,
      row.P,
      row.I,
      probabilityPercent,
      rupiahImpact,
      row.P * row.I,
      'Draft',
      actions,
      [0, 0, 0, 0, 0, 0],
    )

    if (row.indicators.length) {
      risk.kris = row.indicators.map((indicatorName: string) => ({ n: indicatorName, t: 0, u: '', d: 'up' }))
      risk.kri = risk.kris[0]
    }

    if (row.controls.length) {
      risk.ctrls = row.controls.map(controlIdFor)
    }

    registerState.risks.push(risk)
  }
}
