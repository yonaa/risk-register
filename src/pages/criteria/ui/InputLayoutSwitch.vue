<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, isExcelLayout, logAudit } from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')

/** Hidden switch back to the previous input layout (register popup + 8-step wizard). Saved per browser. */
function setInputLayout(event: Event) {
  registerState.value.form = (event.target as HTMLSelectElement).value
  viewState.value.excelForm = null
  logAudit('Input form', registerState.value.form)
}
</script>

<template>
  <details class="card mt-[14px]">
    <summary class="sm cursor-pointer">
      {{ isIndonesian ? 'Lanjutan · form input risiko' : 'Advanced · risk input form' }}
    </summary>

    <label class="f">
      <span>{{ isIndonesian ? 'Tata letak' : 'Layout' }}</span>

      <select
        data-form
        :value="isExcelLayout() ? 'excel' : 'wizard'"
        @change="setInputLayout"
      >
        <option value="excel">
          {{ isIndonesian ? 'Satu popup, bagian berurutan (default)' : 'One popup, all sections (default)' }}
        </option>
        <option value="wizard">
          {{ isIndonesian ? 'Popup daftar cepat + wizard penilaian 8 langkah (sebelumnya)' : 'Quick register popup + 8-step assessment wizard (previous)' }}
        </option>
      </select>

      <small>{{ isIndonesian ? 'Tersimpan di browser ini. Kedua tata letak mengubah data risiko yang sama.' : 'Saved in this browser. Both layouts edit the same risk data.' }}</small>
    </label>
  </details>
</template>
