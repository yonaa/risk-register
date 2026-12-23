import { createSeedState, replaceState, seedRisks } from '@/entities/risk'

/** Reset the shared register state to the demo seed. */
export function resetDemoState() {
  const demoState: any = createSeedState()
  demoState.risks = seedRisks()

  replaceState(demoState)
}
