<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, localize, pickLanguage, riskLevel, hasPermission, logAudit, setConfigChangeReason, CATEGORY_SETS } from '@/entities/risk'
import { AppButton } from '@/shared/ui'

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

/** Appetite scores selectable per category (valid P × I products). */
const APPETITE_SCORES = [1, 2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 16, 20, 25]

const canConfigure = computed(() => hasPermission('conf'))
const noPermissionTitle = computed(() => (canConfigure.value ? undefined : translate('noPerm')))

function setCategoryField(categoryIndex: number, field: string, event: Event) {
  const value = (event.target as HTMLInputElement).value

  registerState.value.cats[categoryIndex][field] = field === 'app' ? +value : value
}

/** Category set: running business or project. Switching replaces the category list. */
function setCategorySet(event: Event) {
  const setName = (event.target as HTMLSelectElement).value

  if (!CATEGORY_SETS[setName] || setName === (registerState.value.catSet || 'core')) {
    return
  }

  registerState.value.catSet = setName
  registerState.value.cats = structuredClone(CATEGORY_SETS[setName])
  setConfigChangeReason('Category set ' + setName)
  logAudit('Category set', setName)
}

const riskCount = (categoryId: string) =>
  registerState.value.risks.filter((risk: any) => risk.cat === categoryId).length

function addCategory() {
  registerState.value.cats.push({
    id: crypto.randomUUID(),
    n: registerState.value.lang === 'id' ? 'Kategori baru' : 'New category',
    sub: '',
    app: 9,
  })
}
</script>

<template>
  <label class="f max-w-[360px]">
    <span>{{ pickLanguage('Category set|Set kategori') }}</span>
    <select
      :value="registerState.catSet || 'core'"
      :disabled="!canConfigure"
      :title="noPermissionTitle"
      @change="setCategorySet"
    >
      <option value="core">{{ pickLanguage('Running business|Bisnis berjalan') }}</option>
      <option value="project">{{ pickLanguage('Project|Proyek') }}</option>
    </select>
    <small>{{ pickLanguage('Switching replaces the category list; risks keep their category code until edited.|Mengganti set mengganti daftar kategori; risiko tetap memakai kode kategorinya sampai diubah.') }}</small>
  </label>
  <table class="stack">
    <thead>
      <tr>
        <th>{{ translate('cat') }}</th>
        <th>{{ translate('subcat') }} (;)</th>
        <th>{{ translate('appetite') }} ({{ translate('maxScore') }})</th>
        <th>{{ registerState.lang === 'id' ? 'Risiko' : 'Risks' }}</th>
      </tr>
    </thead>

    <tbody>
      <tr
        v-for="(category, categoryIndex) in registerState.cats"
        :key="category.id"
      >
        <td>
          <input
            :value="localize(category.n)"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setCategoryField(categoryIndex, 'n', $event)"
          >
        </td>

        <td>
          <input
            class="w-full"
            :value="localize(category.sub)"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setCategoryField(categoryIndex, 'sub', $event)"
          >
        </td>

        <td>
          <select
            :value="category.app"
            :disabled="!canConfigure"
            :title="noPermissionTitle"
            @change="setCategoryField(categoryIndex, 'app', $event)"
          >
            <option
              v-for="appetiteScore in APPETITE_SCORES"
              :key="appetiteScore"
              :value="appetiteScore"
            >
              {{ appetiteScore }} · {{ riskLevel(appetiteScore).n }}
            </option>
          </select>
        </td>

        <td>{{ riskCount(category.id) }}</td>
      </tr>
    </tbody>
  </table>

  <AppButton
    :disabled="!canConfigure"
    :title="noPermissionTitle"
    @click="addCategory"
  >
    + {{ translate('cat') }}
  </AppButton>
</template>
