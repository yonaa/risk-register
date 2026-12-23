/** Report sheets 0-3 (profiles, treatment plan, register update) and the tab list; 4-9 live in report-sheets.ts. */
import { registerState, translate, localize, unitName, riskLevel, inherentScore, residualScore, netExposure, residualNetExposure, formatRupiahShort, formatRupiahFull, numberedText, treatmentCost } from '@/entities/risk'
import { reportContext, isRetired, type ReportContext, type ReportTable } from './report-context'
import { ratingChanges, treatmentChanges, monitoringReport, topRiskEvents, treatmentPlanAttachment, riskAppetiteReport } from './report-sheets'

export type { ReportTable } from './report-context'

/** Report tabs as [English, Indonesian] titles, in tab order. */
export const REPORT_TITLES = [
  ['Risk profile', 'Profil risiko'],
  ['Profile by category', 'Profil per kategori'],
  ['Description & treatment', 'Deskripsi & penanganan'],
  ['Register update', 'Lap. update risk register'],
  ['Rating changes', 'Perubahan peringkat'],
  ['Treatment changes', 'Perubahan penanganan'],
  ['Monitoring report', 'Laporan pemantauan'],
  ['Top risk events', 'Top risk events'],
  ['Treatment plan attachment', 'Lamp. rencana penanganan'],
  ['Risk appetite report', 'Risk appetite report'],
]

const countAtLevel = (risks: any[], levelIndex: number, score: (risk: any) => number) =>
  risks.filter((risk) => riskLevel(score(risk)).i === levelIndex).length

/** Per unit: active / retired counts, then active risks per inherent and residual level; Total row last. */
function riskProfile(context: ReportContext): ReportTable {
  const { risks, activeRisks, levelBands, levelName } = context
  const inherentLabel = translate('inh').toLowerCase()
  const residualLabel = translate('res').toLowerCase()

  const levelCounts = (riskList: any[]) => [
    ...levelBands.map((_band, levelIndex) => countAtLevel(riskList, levelIndex, inherentScore)),
    ...levelBands.map((_band, levelIndex) => countAtLevel(riskList, levelIndex, residualScore)),
  ]

  return {
    headers: [
      translate('unit'),
      'Active',
      'Retired',
      ...levelBands.map((band) => levelName(band) + ' (' + inherentLabel + ')'),
      ...levelBands.map((band) => levelName(band) + ' (' + residualLabel + ')'),
    ],
    rows: [
      ...context.unitIds.map((unitId) => {
        const unitRisks = risks.filter((risk) => risk.u === unitId)
        const unitActive = unitRisks.filter((risk) => !isRetired(risk))

        return [unitName(unitId), unitActive.length, unitRisks.length - unitActive.length, ...levelCounts(unitActive)]
      }),
      ['Total', activeRisks.length, risks.length - activeRisks.length, ...levelCounts(activeRisks)],
    ],
  }
}

function profileByCategory(context: ReportContext): ReportTable {
  const { activeRisks, levelBands, levelName } = context
  const usedCategories = registerState.cats.filter((category: any) => activeRisks.some((risk) => risk.cat === category.id))

  return {
    headers: [translate('cat'), ...levelBands.map(levelName), translate('netInh'), translate('netRes')],
    rows: usedCategories.map((category: any) => {
      const categoryRisks = activeRisks.filter((risk) => risk.cat === category.id)

      return [
        localize(category.n),
        ...levelBands.map((_band, levelIndex) => countAtLevel(categoryRisks, levelIndex, inherentScore)),
        formatRupiahShort(categoryRisks.reduce((total, risk) => total + netExposure(risk), 0)),
        formatRupiahShort(categoryRisks.reduce((total, risk) => total + residualNetExposure(risk), 0)),
      ]
    }),
  }
}

/** numbered treatment work plan and its cost plan per risk. */
function descriptionAndTreatment(context: ReportContext): ReportTable {
  const { pickLanguage } = context

  return {
    headers: [
      'No.',
      translate('event'),
      translate('code'),
      pickLanguage('Treatment work plan|Rincian rencana kerja - tindakan penanganan'),
      pickLanguage('Treatment cost plan (Rp)|Rencana biaya penanganan (Rp)'),
    ],
    rows: context.risks.map((risk) => [
      context.registerNumber(risk),
      localize(risk.ev),
      risk.code,
      numberedText(risk.acts.map((action: any) => localize(action.n))),
      formatRupiahFull(treatmentCost(risk)),
    ]),
  }
}

/** per unit retired and newly identified risks (no initial status = new). */
function registerUpdate(context: ReportContext): ReportTable {
  const { risks, activeRisks, registerNumber, pickLanguage } = context
  const isNew = (risk: any) => !isRetired(risk) && !risk.p0

  return {
    headers: [
      translate('unit'),
      'Retired',
      pickLanguage('Retired (no.)|Retired (nomor)'),
      pickLanguage('New this period|Baru teridentifikasi'),
      pickLanguage('New (no.)|Baru (nomor)'),
      pickLanguage('Active total|Total aktif'),
    ],
    rows: [
      ...context.unitIds.map((unitId) => {
        const unitRisks = risks.filter((risk) => risk.u === unitId)
        const retiredRisks = unitRisks.filter(isRetired)
        const newRisks = unitRisks.filter(isNew)

        return [
          unitName(unitId),
          retiredRisks.length,
          retiredRisks.map(registerNumber).join(', ') || '—',
          newRisks.length,
          newRisks.map(registerNumber).join(', ') || '—',
          unitRisks.length - retiredRisks.length,
        ]
      }),
      ['Total', risks.length - activeRisks.length, '', activeRisks.filter((risk) => !risk.p0).length, '', activeRisks.length],
    ],
  }
}

/** Builds the table for one report tab (index into REPORT_TITLES). */
export function buildReport(reportIndex: number): ReportTable {
  const context = reportContext()

  const builders = [
    riskProfile,
    profileByCategory,
    descriptionAndTreatment,
    registerUpdate,
    ratingChanges,
    treatmentChanges,
    monitoringReport,
    topRiskEvents,
    treatmentPlanAttachment,
  ]

  return (builders[reportIndex] ?? riskAppetiteReport)(context)
}
