<script setup lang="ts">
/** One unit in the organisation tree (recursive). Used only by OrgPage. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, hasPermission, logAudit, librarySectors, unitFunction, functionName, UNIT_FUNCTIONS } from '@/entities/risk'
import { AppButton } from '@/shared/ui'
import { NEXT_UNIT_TYPE, unitTypeLabel } from '../model/unit-types'

const props = defineProps<{ orgUnit: any }>()

const emit = defineEmits<{
  addChild: [parentUnit: any]
  rename: [orgUnit: any]
  delete: [orgUnit: any]
}>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const childUnits = computed(() => registerState.value.org.filter(
  (childUnit: any) => childUnit.p === props.orgUnit.id,
))

const riskCount = computed(() => registerState.value.risks.filter(
  (risk: any) => risk.u === props.orgUnit.id,
).length)

const riskCountLabel = computed(() => {
  if (!riskCount.value) {
    return ''
  }

  return riskCount.value + ' ' + (registerState.value.lang === 'id' ? 'risiko' : 'risks')
})

const canConfigure = computed(() => hasPermission('conf'))
const permissionTitle = computed(() => canConfigure.value ? undefined : translate('noPerm'))

const isCompany = computed(() => !props.orgUnit.p)

/** Function the library uses for this unit (explicit, guessed from the name, or inherited). */
const effectiveFunction = computed(() => {
  registerState.value.org.length // re-evaluate when units change

  return unitFunction(props.orgUnit.id)
})

const autoFunctionLabel = computed(() => {
  const prefix = registerState.value.lang === 'id' ? 'Otomatis' : 'Auto'
  const guessed = props.orgUnit.fn ? null : effectiveFunction.value

  return prefix + (guessed ? ': ' + functionName(guessed) : '')
})

function setSector(sectorKey: string) {
  props.orgUnit.sec = sectorKey
  logAudit('Entity sector', sectorKey)
}

function setFunction(functionKey: string) {
  if (functionKey) {
    props.orgUnit.fn = functionKey
  } else {
    delete props.orgUnit.fn
  }

  logAudit('Unit function', props.orgUnit.id + ' = ' + (functionKey || 'auto'))
}
</script>

<template>
  <li>
    <div class="nd">
      <span class="pill">{{ unitTypeLabel(orgUnit.t) }}</span>
      <b>{{ localize(orgUnit.n) }}</b>
      <span class="dim sm">{{ riskCountLabel }}</span>
      <label
        v-if="isCompany"
        class="ofn"
      >
        <span class="dim sm">{{ registerState.lang === 'id' ? 'Sektor' : 'Sector' }}</span>
        <select
          :value="orgUnit.sec || 'food'"
          :disabled="!canConfigure"
          :title="permissionTitle"
          @change="setSector(($event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="[sectorKey, sectorName] in librarySectors()"
            :key="sectorKey"
            :value="sectorKey"
          >
            {{ localize(sectorName) }}
          </option>
        </select>
      </label>
      <label
        v-else
        class="ofn"
      >
        <span class="dim sm">{{ registerState.lang === 'id' ? 'Fungsi' : 'Function' }}</span>
        <select
          :value="orgUnit.fn || ''"
          :disabled="!canConfigure"
          :title="permissionTitle"
          @change="setFunction(($event.target as HTMLSelectElement).value)"
        >
          <option value="">{{ autoFunctionLabel }}</option>
          <option
            v-for="[functionKey] in UNIT_FUNCTIONS"
            :key="functionKey"
            :value="functionKey"
          >
            {{ functionName(functionKey) }}
          </option>
        </select>
        <RouterLink
          v-if="effectiveFunction"
          class="sm"
          :to="{ path: '/library', query: { fn: effectiveFunction } }"
        >
          {{ translate('library') }}
        </RouterLink>
      </label>
      <span class="ml-auto flex gap-[6px]">
        <AppButton
          v-if="NEXT_UNIT_TYPE[orgUnit.t]"
          size="small"
          :disabled="!canConfigure"
          :title="permissionTitle"
          @click="emit('addChild', orgUnit)"
        >
          + {{ unitTypeLabel(NEXT_UNIT_TYPE[orgUnit.t]) }}
        </AppButton>
        <AppButton
          size="small"
          :disabled="!canConfigure"
          :title="permissionTitle"
          @click="emit('rename', orgUnit)"
        >
          {{ translate('rename') }}
        </AppButton>
        <AppButton
          v-if="orgUnit.p && !childUnits.length && !riskCount"
          variant="danger"
          size="small"
          :disabled="!canConfigure"
          :title="permissionTitle"
          @click="emit('delete', orgUnit)"
        >
          {{ translate('del') }}
        </AppButton>
      </span>
    </div>
    <ul v-if="childUnits.length">
      <OrgNode
        v-for="childUnit in childUnits"
        :key="childUnit.id"
        :org-unit="childUnit"
        @add-child="emit('addChild', $event)"
        @rename="emit('rename', $event)"
        @delete="emit('delete', $event)"
      />
    </ul>
  </li>
</template>
