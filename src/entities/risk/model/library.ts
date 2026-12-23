// Risk library per sector: objectives -> events -> causes, KRIs (kx), controls (cx) and treatment actions.
// food = food distribution, built from the demo register. Each objective has a function key f.
import { DEMO_RISKS, OBJECTIVES } from './data/demo-register'
import { bilingual } from './bilingual'

export { bilingual }

function libraryEventOf(risk: (typeof DEMO_RISKS)[number]) {
  const kris = risk.kris.map(([name, unit, appetite, tolerance, direction]) => ({ n: bilingual(name), u: bilingual(unit), a: appetite, t: tolerance, d: direction }))
  const controls = risk.ctrls.map(([name, type]) => ({ n: bilingual(name), t: type }))

  return {
    n: bilingual(risk.ev), ca: risk.ca.map(bilingual), qi: bilingual(risk.qi), cat: risk.cat,
    kri: kris[0], kx: kris, ct: controls[0], cx: controls,
    acts: risk.acts.map(([name, cost, start, end]) => ({ n: bilingual(name), c: cost * 1e6, s: start, e: end })),
  }
}

export const RISK_LIBRARY: Record<string, any> = {
  food: {
    n: bilingual('Food distribution|Distribusi pangan'),
    o: Object.entries(OBJECTIVES).map(([objectiveId, [, functionKey, name]]) => ({
      n: bilingual(name), f: functionKey, src: 'library',
      ev: DEMO_RISKS.filter((risk) => risk.o === objectiveId).map(libraryEventOf),
    })),
  },
}
