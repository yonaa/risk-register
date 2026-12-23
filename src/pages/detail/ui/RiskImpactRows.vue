<script setup lang="ts">
/** Table rows of one gross financial impact list (fi / rfi): items, Σ against BTR → minimum I, P% → P, net value. */
import { computed } from 'vue'
import { translate, localize, pickLanguage, formatRupiahFull, impactItemRupiah, rupiahLevel, toleranceLimit } from '@/entities/risk'
import { NumberedList } from '@/shared/ui'

const props = defineProps<{ risk: any; residual?: boolean }>()

const items = computed(() => (props.residual ? props.risk.rfi : props.risk.fi))
const total = computed(() => (props.residual ? props.risk.rrp : props.risk.rp))
const percent = computed(() => (props.residual ? props.risk.rpp : props.risk.pp))
const probability = computed(() => (props.residual ? props.risk.rP : props.risk.P))
</script>

<template>
  <tr>
    <th class="w-[32%] text-left mut">
      {{ translate('finImp') }} {{ translate(residual ? 'res' : 'inh').toLowerCase() }}
    </th>
    <td>
      <NumberedList :items="items">
        <template #default="{ item }">
          {{ localize(item.d) || '—' }} <span class="sm dim">· {{ formatRupiahFull(impactItemRupiah(item)) }}</span>
        </template>
      </NumberedList>
      <div class="sm">
        Σ {{ formatRupiahFull(total) }} · {{ (total / toleranceLimit()).toFixed(2) }} × BTR → I ≥ {{ rupiahLevel(total) }}
        · P {{ percent }}% → P{{ probability }}
      </div>
      <div class="sm">
        {{ pickLanguage('Net|Nilai bersih') }} = {{ formatRupiahFull(total) }} × {{ percent }}% = {{ formatRupiahFull(total * percent / 100) }}
      </div>
    </td>
  </tr>
</template>
