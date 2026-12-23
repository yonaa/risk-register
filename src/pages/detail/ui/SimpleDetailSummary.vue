<script setup lang="ts">
/** Simple mode risk page: level before → after, owner, next action; the full detail (slot) folded below. */
import { computed } from 'vue'
import { LevelBadge, StatusBadge, translate, localize, pickLanguage, unitName, inherentScore, residualScore, riskAppetite, actionProgress, hasPermission, editRisk } from '@/entities/risk'
import { AppButton, Icon } from '@/shared/ui'

const props = defineProps<{ risk: any }>()

const nextAction = computed(() => props.risk.acts.find((action: any) => actionProgress(action).pct < 100))
const isStillAbove = computed(() => residualScore(props.risk) > riskAppetite(props.risk))
</script>

<template>
  <div class="top">
    <div>
      <p class="sub">
        <RouterLink to="/register">← {{ translate('back') }}</RouterLink>
      </p>
      <h1><span class="code">{{ risk.code }}</span> {{ localize(risk.ev) }}</h1>
      <p class="sub">{{ unitName(risk.u) }} · <StatusBadge :status="risk.st" /></p>
    </div>
    <AppButton
      v-if="hasPermission('risk', risk.code)"
      variant="primary"
      @click="editRisk(risk.code)"
    >
      <Icon name="file-pen" />{{ pickLanguage('Edit risk|Ubah risiko') }}
    </AppButton>
  </div>

  <div class="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] mb-[14px]">
    <div class="kpi">
      <span>{{ pickLanguage('Level: before → after treatment|Level: sebelum → sesudah penanganan') }}</span>
      <b class="text-[16px]"><LevelBadge :score="inherentScore(risk)" /> → <LevelBadge :score="residualScore(risk)" /></b>
      <small>
        {{ inherentScore(risk) }} → {{ residualScore(risk) }} ·
        {{ isStillAbove ? pickLanguage('still above appetite|masih di atas selera') : pickLanguage('within appetite|dalam selera') }}
        (≤ {{ riskAppetite(risk) }})
      </small>
    </div>
    <div class="kpi">
      <span>{{ translate('owner') }}</span>
      <b class="text-[16px]">{{ risk.owner || '—' }}</b>
      <small>{{ localize(risk.pos) || '' }}</small>
    </div>
    <div class="kpi">
      <span>{{ pickLanguage('Next action|Tindakan berikutnya') }}</span>
      <b class="text-[14px] leading-[1.35]">{{ nextAction ? localize(nextAction.n) : '—' }}</b>
      <small v-if="nextAction">PIC {{ nextAction.ow || '—' }} · {{ actionProgress(nextAction).pct }}%</small>
    </div>
  </div>

  <details
    class="card"
    data-full
  >
    <summary class="cursor-pointer text-pri">
      {{ pickLanguage('Show full detail (all fields, heat map, treatment, KRI, review)|Tampilkan detail lengkap (semua isian, peta panas, penanganan, KRI, kajian)') }}
    </summary>
    <div class="mt-[12px]">
      <slot />
    </div>
  </details>
</template>
