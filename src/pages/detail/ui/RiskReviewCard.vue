<script setup lang="ts">
/** Follow-up & review: treatment already done, review comments and dates, revision number. */
import { computed } from 'vue'
import { pickLanguage } from '@/entities/risk'

const props = defineProps<{ risk: any }>()

const reviewRows = computed(() => [
  ['Treatment already done|Penanganan yang telah dilakukan', props.risk.done],
  ['Review status, date & comments|Status tanggal & komentar kajian', props.risk.rv],
  ['Next review date|Tanggal review selanjutnya', props.risk.nrv],
  ['Registration date|Tanggal registrasi', props.risk.rd],
  ['Revision no.|Nomor revisi', props.risk.rev],
])
</script>

<template>
  <div class="card mb-[14px]">
    <h2>{{ pickLanguage('Follow-up & review|Tindak lanjut & kajian') }}</h2>
    <table>
      <tr
        v-for="[label, value] in reviewRows"
        :key="label"
      >
        <th class="w-[32%] text-left mut">{{ pickLanguage(label) }}</th>
        <td>{{ value || '—' }}</td>
      </tr>
    </table>
  </div>
</template>
