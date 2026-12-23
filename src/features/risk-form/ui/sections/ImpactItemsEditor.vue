<script setup lang="ts">
/**
 * Gross financial impact line items (risk.fi inherent / risk.rfi residual): description, amount, IDR or USD.
 * The total against BTR gives the financial impact index (USD × the exchange rate on the BTR page).
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, localize, pickLanguage, translate, formatRupiahFull, impactItemRupiah, sumImpactItems, rupiahLevel, toleranceLimit } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { setImpactItemField } from '../../model/risk-form'

const props = defineProps<{ risk: any; listKey: 'fi' | 'rfi' }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const items = computed<any[]>(() => props.risk[props.listKey])
const total = computed(() => sumImpactItems(items.value))
const hasUsdItem = computed(() => items.value.some((item) => item.cu === 'USD'))

const addItem = () => items.value.push({ d: '', a: 0, cu: 'IDR' })
const removeItem = (itemIndex: number) => items.value.length > 1 && items.value.splice(itemIndex, 1)
</script>

<template>
  <div class="scroll">
    <table>
      <thead>
        <tr>
          <th>{{ pickLanguage('Item|Rincian') }}</th>
          <th>{{ pickLanguage('Amount|Nilai') }}</th>
          <th>{{ pickLanguage('Currency|Mata uang') }}</th>
          <th class="r">Rp</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(item, itemIndex) in items"
          :key="itemIndex"
        >
          <td>
            <input
              :value="localize(item.d)"
              class="min-w-[220px]"
              :placeholder="pickLanguage('e.g. lost revenue, fines, repair|mis. kehilangan pendapatan, denda, perbaikan')"
              :aria-label="pickLanguage('Item|Rincian') + ' ' + (itemIndex + 1)"
              @change="setImpactItemField(risk, listKey, itemIndex, 'd', $event)"
            >
          </td>
          <td>
            <input
              type="number"
              step="any"
              min="0"
              class="w-[160px]"
              :value="item.a"
              :aria-label="pickLanguage('Amount|Nilai') + ' ' + (itemIndex + 1)"
              @change="setImpactItemField(risk, listKey, itemIndex, 'a', $event)"
            >
          </td>
          <td>
            <select
              class="w-[90px]"
              :value="item.cu"
              :aria-label="pickLanguage('Currency|Mata uang') + ' ' + (itemIndex + 1)"
              @change="setImpactItemField(risk, listKey, itemIndex, 'cu', $event)"
            >
              <option value="IDR">IDR</option>
              <option value="USD">USD</option>
            </select>
          </td>
          <td class="r nw">{{ formatRupiahFull(impactItemRupiah(item)) }}</td>
          <td>
            <AppButton
              v-if="items.length > 1"
              size="small"
              variant="danger"
              @click="removeItem(itemIndex)"
            >
              {{ translate('remove') }}
            </AppButton>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="flex gap-[12px] items-center flex-wrap mt-[8px]">
    <AppButton @click="addItem()">
      {{ pickLanguage('+ Add item|+ Tambah rincian') }}
    </AppButton>
    <span class="sm">
      Total {{ formatRupiahFull(total) }} · {{ (total / toleranceLimit()).toFixed(2) }} × BTR →
      {{ pickLanguage('financial index|indeks finansial') }} <b>{{ rupiahLevel(total) }}</b>
    </span>
    <span
      v-if="hasUsdItem"
      class="sm dim"
    >USD 1 = {{ formatRupiahFull(registerState.fx) }}</span>
  </div>
</template>
