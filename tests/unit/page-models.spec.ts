import { beforeEach, describe, expect, it } from 'vitest'
import { registerState } from '@/entities/risk'
import { parseImport, importRows } from '@/pages/import-export/model/import-export.model'
import { buildKriCards } from '@/pages/kri/model/kri-card'
import { averageProgress, formatPercent, sumField } from '@/pages/holding/model/holding-stats'
import { buildReport, REPORT_TITLES } from '@/pages/reports/model/reports.model'
import { resetDemoState } from '../demo-state'

describe('import parsing', () => {
  beforeEach(resetDemoState)

  it('needs a header and a data row', () => {
    expect(parseImport('Code').ok).toHaveLength(0)
  })

  it('reads tab-separated Excel rows and imports the valid ones', () => {
    const text = [
      'Code\tRisk event\tCauses\tLikelihood level\tImpact level\tUnit',
      'IMP-01\tServer room flooded\tNo drainage\t2\t3\tIT',
    ].join('\n')
    const preview = parseImport(text)
    const riskCount = registerState.risks.length

    expect(preview.ok).toHaveLength(1)

    importRows(preview.ok)

    expect(registerState.risks).toHaveLength(riskCount + 1)
    expect(registerState.risks.at(-1).code).toBe('IMP-01')
  })
})

describe('page models', () => {
  beforeEach(resetDemoState)

  it('sorts KRI cards worst band first', () => {
    const cards = buildKriCards(registerState.risks.filter((risk: any) => risk.kv.length))
    const bands = cards.map((card) => card.currentBandIndex)

    expect(bands).toEqual([...bands].sort((first, second) => second - first))
  })

  it('sums holding rows', () => {
    const rows = [{ pg: 20, n: 1 }, { pg: 40, n: 2 }]

    expect(sumField(rows, 'n')).toBe(3)
    expect(averageProgress(rows)).toBe(30)
    expect(formatPercent(1, 4)).toBe('25%')
    expect(formatPercent(1, 0)).toBe('—')
  })

  it('builds every report with rows as wide as the headers', () => {
    REPORT_TITLES.forEach((_, reportIndex) => {
      const report = buildReport(reportIndex)

      expect(report.rows.every((row) => row.length === report.headers.length)).toBe(true)
    })
  })
})
