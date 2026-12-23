<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, hasPermission, logAudit, openRisk, visibleRisks } from '@/entities/risk'
import { AppButton } from '@/shared/ui'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const canConfigure = computed(() => hasPermission('conf'))
const noPermissionTitle = computed(() => (canConfigure.value ? undefined : translate('noPerm')))

const CONTROL_TYPES = ['Preventive', 'Detective', 'Corrective']
const CONTROL_EFFECTIVENESS = ['Effective', 'Adequate', 'Weak']

function setControlField(controlIndex: number, field: string, event: Event) {
  registerState.value.ctrls[controlIndex][field] = (event.target as HTMLInputElement).value
}

function addControl() {
  const controlId = 'C' + (registerState.value.ctrls.length + 1)

  registerState.value.ctrls.push({
    id: controlId,
    n: registerState.value.lang === 'id' ? 'Kontrol baru' : 'New control',
    t: 'Preventive',
    e: 'Adequate',
  })

  logAudit('Add control', controlId)
}

const linkedRisks = (controlId: string) =>
  visibleRisks().filter((risk: any) => risk.ctrls.includes(controlId))
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('controls') }}</h1>
      <p class="sub">{{ translate('ctrlSub') }}</p>
    </div>
    <AppButton
      variant="primary"
      :disabled="!canConfigure"
      :title="noPermissionTitle"
      @click="addControl"
    >
      + {{ translate('add') }}
    </AppButton>
  </div>

  <div class="card scroll">
    <table class="stack">
      <thead>
        <tr>
          <th>ID</th>
          <th>{{ translate('name') }}</th>
          <th>{{ translate('ctype') }}</th>
          <th>{{ translate('eff') }}</th>
          <th>{{ translate('linked') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(control, controlIndex) in registerState.ctrls" :key="control.id">
          <td class="code">{{ control.id }}</td>
          <td>
            <input
              :value="localize(control.n)"
              class="w-full"
              :disabled="!canConfigure"
              :title="noPermissionTitle"
              @change="setControlField(controlIndex, 'n', $event)"
            >
          </td>
          <td>
            <select
              :value="control.t"
              :disabled="!canConfigure"
              :title="noPermissionTitle"
              @change="setControlField(controlIndex, 't', $event)"
            >
              <option v-for="controlType in CONTROL_TYPES" :key="controlType" :value="controlType">
                {{ translate(controlType) }}
              </option>
            </select>
          </td>
          <td>
            <select
              :value="control.e"
              :disabled="!canConfigure"
              :title="noPermissionTitle"
              @change="setControlField(controlIndex, 'e', $event)"
            >
              <option v-for="effectiveness in CONTROL_EFFECTIVENESS" :key="effectiveness" :value="effectiveness">
                {{ translate(effectiveness) }}
              </option>
            </select>
          </td>
          <td>
            <template v-if="linkedRisks(control.id).length">
              <template v-for="risk in linkedRisks(control.id)" :key="risk.code">
                <span
                  class="chip"
                  role="link"
                  tabindex="0"
                  @click="openRisk(risk.code)"
                  @keydown.enter="openRisk(risk.code)"
                >{{ risk.code }}</span>{{ ' ' }}
              </template>
            </template>
            <template v-else>—</template>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
