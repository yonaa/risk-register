<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, LEVEL_BANDS, bandLowerBound, RiskMatrix } from '@/entities/risk'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const isIndonesian = computed(() => registerState.value.lang === 'id')
const levelBands = computed<any[]>(() => LEVEL_BANDS[registerState.value.std as keyof typeof LEVEL_BANDS])
</script>

<template>
  <div class="grid g2">
    <div>
      <RiskMatrix />
    </div>

    <div>
      <h3>{{ translate('preset') }}: {{ registerState.std === 'iso' ? 'ISO 31000' : (registerState.lang === 'id' ? '5 level' : '5 levels') }}</h3>

      <table>
        <thead>
          <tr>
            <th>{{ translate('level') }}</th>
            <th>{{ translate('score') }}</th>
          </tr>
        </thead>

        <tbody>
          <tr
            v-for="(band, bandIndex) in levelBands"
            :key="bandIndex"
          >
            <td>
              <span
                class="dot"
                :style="{ background: band[1] }"
              ></span>{{ isIndonesian ? band[3] : band[2] }}
            </td>
            <td>{{ bandLowerBound(levelBands, bandIndex) }} – {{ band[0] }}</td>
          </tr>
        </tbody>
      </table>

      <p class="sm dim">
        {{ isIndonesian
          ? 'Ganti preset di bilah atas (ISO 31000 / 5 level). Preset 5 level memakai warna merah–jingga–kuning–hijau.'
          : 'Switch the preset in the top bar (ISO 31000 / 5 levels). The 5-level preset uses red–orange–yellow–green.' }}
      </p>
    </div>
  </div>
</template>
