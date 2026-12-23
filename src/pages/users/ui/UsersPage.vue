<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, ROLES, roleName, hasPermission } from '@/entities/risk'
import { AppButton } from '@/shared/ui'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const canConfigure = computed(() => hasPermission('conf'))
const noPermissionTitle = computed(() => (canConfigure.value ? undefined : translate('noPerm')))

const scopeUnits = computed(() =>
  registerState.value.org.filter((orgUnit: any) => orgUnit.t !== 'section'),
)

function setUserField(userIndex: number, field: string, event: Event) {
  registerState.value.users[userIndex][field] = (event.target as HTMLInputElement).value
}

function addUser() {
  registerState.value.users.push({
    id: crypto.randomUUID(),
    n: registerState.value.lang === 'id' ? 'Pengguna baru' : 'New user',
    r: 'view',
    s: 'rs',
  })
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('users') }}</h1>
      <p class="sub">{{ translate('usersSub') }}</p>
    </div>
    <AppButton
      variant="primary"
      :disabled="!canConfigure"
      :title="noPermissionTitle"
      @click="addUser"
    >
      + {{ translate('add') }}
    </AppButton>
  </div>

  <div class="card scroll">
    <table class="stack">
      <thead>
        <tr>
          <th>{{ translate('name') }}</th>
          <th>{{ translate('role') }}</th>
          <th>{{ translate('scope') }}</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(user, userIndex) in registerState.users" :key="user.id">
          <td>
            <input
              :value="user.n"
              :disabled="!canConfigure"
              :title="noPermissionTitle"
              @change="setUserField(userIndex, 'n', $event)"
            >
          </td>
          <td>
            <select
              :value="user.r"
              :disabled="!canConfigure"
              :title="noPermissionTitle"
              @change="setUserField(userIndex, 'r', $event)"
            >
              <option v-for="roleKey in Object.keys(ROLES)" :key="roleKey" :value="roleKey">
                {{ roleName(roleKey) }}
              </option>
            </select>
          </td>
          <td>
            <select
              :value="user.s"
              :disabled="!canConfigure"
              :title="noPermissionTitle"
              @change="setUserField(userIndex, 's', $event)"
            >
              <option v-for="orgUnit in scopeUnits" :key="orgUnit.id" :value="orgUnit.id">
                {{ localize(orgUnit.n) }}
              </option>
            </select>
          </td>
          <td>
            <span
              v-if="user.id === registerState.actas"
              class="badge text-[var(--pri-s)]"
            >{{ translate('actas') }}</span>
            <AppButton
              v-else
              size="small"
              @click="registerState.actas = user.id"
            >
              {{ translate('actas') }}
            </AppButton>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="sm dim">
      {{
        registerState.lang === 'id'
          ? 'Champion mengisi dan mengajukan risiko unitnya; Manajer Risiko pusat meninjau dan menyetujui; Pembaca hanya melihat.'
          : 'Champions enter and submit risks for their unit; the central Risk Manager reviews and approves; Viewers read only.'
      }}
    </p>
  </div>
</template>
