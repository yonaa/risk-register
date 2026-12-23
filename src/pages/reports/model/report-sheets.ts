/** Report sheets 4-9. */
import { registerState, translate, localize, unitName, riskLevel, inherentScore, residualScore, highestImpact, actionProgress, riskAppetite, formatRupiahFull, numberedText, treatmentCost, costVariance } from '@/entities/risk'
import { percentText, type ReportContext, type ReportTable } from './report-context'

const actionNames = (actions: any[]) => numberedText(actions.map((action: any) => localize(action.n)))

/** Initial status (p0) against now: effectiveness and direction of the rating. */
export function ratingChanges(context: ReportContext): ReportTable {
  const { pickLanguage } = context

  return {
    headers: [
      'No.', translate('code'), translate('event'),
      pickLanguage('Treatment done|Tindakan penanganan yang telah dilakukan'),
      pickLanguage('Effectiveness|Efektivitas'),
      pickLanguage('P initial|P awal'), pickLanguage('I initial|I awal'), pickLanguage('Initial status|Status awal'),
      pickLanguage('P final|P akhir'), pickLanguage('I final|I akhir'), pickLanguage('Final status|Status akhir'),
      pickLanguage('Note|Keterangan'),
    ],
    rows: context.risks.map((risk) => {
      const initialScore = risk.p0 ? risk.p0[0] * risk.p0[1] : null
      const score = inherentScore(risk)
      const doneText = risk.done || actionNames(risk.acts.filter((action: any) => actionProgress(action).d)) || '—'

      let effectiveness = '—'
      let note = pickLanguage('New risk|Risiko baru')

      if (initialScore != null) {
        effectiveness = score < initialScore ? pickLanguage('Adequately effective|Cukup efektif') : pickLanguage('Less effective|Kurang efektif')

        if (score > initialScore) {
          note = '▲ ' + translate('up')
        } else if (score < initialScore) {
          note = '▼ ' + translate('down')
        } else {
          note = '= ' + translate('same')
        }
      }

      return [
        context.registerNumber(risk), risk.code, localize(risk.ev), doneText, effectiveness,
        risk.p0 ? risk.p0[0] : '—', risk.p0 ? risk.p0[1] : '—',
        initialScore == null ? '—' : initialScore + ' · ' + riskLevel(initialScore).n,
        risk.P, highestImpact(risk), score + ' · ' + riskLevel(score).n, note,
      ]
    }),
  }
}

/** Initial treatment vs actions added after approval (action.add). */
export function treatmentChanges(context: ReportContext): ReportTable {
  const { pickLanguage } = context

  return {
    headers: [
      'No.', translate('code'), translate('event'), pickLanguage('Date|Tanggal'),
      pickLanguage('Initial treatment|Penanganan risiko awal'),
      pickLanguage('Change / addition|Perubahan/tambahan penanganan'),
      pickLanguage('Est. cost (Rp)|Estimasi biaya (Rp)'), translate('owner'), pickLanguage('Implementer|Pelaksana'),
    ],
    rows: context.risks.map((risk) => [
      context.registerNumber(risk), risk.code, localize(risk.ev), risk.rd || 'FY 2026',
      actionNames(risk.acts.filter((action: any) => !action.add)),
      actionNames(risk.acts.filter((action: any) => action.add)) || '—',
      formatRupiahFull(treatmentCost(risk)), risk.owner || '—',
      [...new Set(risk.acts.map((action: any) => action.ow).filter(Boolean))].join(', ') || '—',
    ]),
  }
}

/** One row per action: on schedule up to the current period, planned vs realised cost. */
export function monitoringReport(context: ReportContext): ReportTable {
  const { pickLanguage } = context
  const monthName = context.monthNames[registerState.period]

  return {
    headers: [
      'No.', translate('code'), translate('event'), translate('action'),
      pickLanguage('Schedule (to ' + monthName + ')|Jadwal (s.d. ' + monthName + ')'),
      pickLanguage('Cost plan|Biaya rencana'), pickLanguage('Realised|Realisasi'), pickLanguage('Cost variance|Varians biaya'),
      translate('owner'), pickLanguage('Implementer|Pelaksana'),
    ],
    rows: context.risks.flatMap((risk) => risk.acts.map((action: any) => [
      context.registerNumber(risk), risk.code, localize(risk.ev), localize(action.n),
      actionProgress(action).late ? pickLanguage('Behind|Tidak sesuai') : pickLanguage('On track|Sesuai'),
      formatRupiahFull(+action.c || 0),
      action.rc ? formatRupiahFull(+action.rc) : '—',
      action.rc ? percentText(costVariance(+action.c, +action.rc)) : '—',
      risk.owner || '—', action.ow || '—',
    ])),
  }
}

export function topRiskEvents(context: ReportContext): ReportTable {
  const { pickLanguage } = context

  return {
    headers: [
      'No.', translate('code'), pickLanguage('Register no.|No pada risk register'), pickLanguage('Identified|Tanggal identifikasi'),
      translate('event'), pickLanguage('Inherent level|Tingkat risiko inheren'), translate('owner'), translate('unit'),
    ],
    rows: context.ranked.map((risk, rank) => [
      rank + 1, risk.code, context.registerNumber(risk), risk.rd || '2026', localize(risk.ev),
      inherentScore(risk) + ' · ' + riskLevel(inherentScore(risk)).n, risk.owner || '—', unitName(risk.u),
    ]),
  }
}

/** Weekly plan / realisation grid per action: ■■■■ realised month, □□□□ planned month. */
export function treatmentPlanAttachment(context: ReportContext): ReportTable {
  const { pickLanguage } = context

  return {
    headers: [
      translate('code'), translate('event'), translate('action'), translate('owner'), 'PIC',
      pickLanguage('Cost plan|Biaya rencana'), pickLanguage('Realised|Realisasi'),
      ...context.monthNames.map((monthName) => monthName + ' W1–4'),
    ],
    rows: context.risks.flatMap((risk) => risk.acts.map((action: any) => [
      risk.code, localize(risk.ev), localize(action.n), risk.owner || '—', action.ow || '—',
      formatRupiahFull(+action.c || 0), action.rc ? formatRupiahFull(+action.rc) : '—',
      ...action.pl.map((planned: number, monthIndex: number) => {
        if (action.re[monthIndex]) {
          return '■■■■'
        }

        return planned ? '□□□□' : ''
      }),
    ])),
  }
}

/** Ranked risks against their own appetite target (risk.app, else the category appetite). */
export function riskAppetiteReport(context: ReportContext): ReportTable {
  const { pickLanguage } = context

  return {
    headers: [
      'No.', translate('code'), pickLanguage('Register no.|No pada risk register'), translate('event'),
      pickLanguage('Inherent status|Status risiko inheren'), pickLanguage('Residual status|Status risiko residual'),
      pickLanguage('Target / risk appetite|Target risiko / risk appetite'), pickLanguage('Note|Keterangan'),
    ],
    rows: context.ranked.map((risk, rank) => {
      const appetite = riskAppetite(risk)

      return [
        rank + 1, risk.code, context.registerNumber(risk), localize(risk.ev),
        riskLevel(inherentScore(risk)).n, riskLevel(residualScore(risk)).n,
        riskLevel(appetite).n + ' (≤ ' + appetite + ')',
        residualScore(risk) <= appetite
          ? pickLanguage('Residual within target|Residual sesuai target')
          : pickLanguage('Residual above target|Residual di atas target'),
      ]
    }),
  }
}
