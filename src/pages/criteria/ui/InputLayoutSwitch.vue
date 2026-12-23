<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, logAudit } from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')

/** Switch between the form page (default) and the two popup layouts. Saved per browser. */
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
        :value="registerState.form || 'page'"
        @change="setInputLayout"
      >
        <option value="page">
          {{ isIndonesian ? 'Halaman penuh dengan 8 langkah (default)' : 'Full page with 8 steps (default)' }}
        </option>
        <option value="excel">
          {{ isIndonesian ? 'Satu popup, bagian berurutan' : 'One popup, all sections' }}
        </option>
        <option value="wizard">
          {{ isIndonesian ? 'Popup daftar cepat, lalu halaman 8 langkah' : 'Quick register popup, then the 8-step page' }}
        </option>
      </select>

      <small>{{ isIndonesian ? 'Tersimpan di browser ini. Semua tata letak mengubah data risiko yang sama.' : 'Saved in this browser. All layouts edit the same risk data.' }}</small>
    </label>
  </details>
</template>
