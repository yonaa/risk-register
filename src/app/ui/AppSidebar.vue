<script setup lang="ts">
/**
 * Sidebar: brand, entity, navigation with counts, acting-as user and reset demo.
 * Simple mode: Home, Risks, My tasks, Reports, then every other page under a collapsed "Advanced" group.
 */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { TITLE, VERSION } from '@/shared/config'
import { AppButton, Icon } from '@/shared/ui'
import { useRiskStore, translate, treatmentTerm, roleName, localize, pickLanguage, isAboveAppetite, NAVIGATION, isNavHidden, visibleRisks, isSimpleMode, myTasks } from '@/entities/risk'

const props = defineProps<{ navPage: string }>()

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

/** Simple navigation: [page, icon, "English|Indonesia" label]. */
const SIMPLE_NAVIGATION: [string, string, string][] = [
  ['dashboard', 'layout-dashboard', 'Home|Beranda'],
  ['register', 'list-checks', 'Risks|Risiko'],
  ['tasks', 'stamp', 'My tasks|Tugas saya'],
  ['reports', 'file-text', 'Reports|Laporan'],
]

const advancedNavItems = computed(() => NAVIGATION
  .flatMap(([, navItems]) => navItems)
  .filter(([routeName]) => !SIMPLE_NAVIGATION.some(([simpleRoute]) => simpleRoute === routeName) && !isNavHidden(routeName)))

const isAdvancedOpen = computed(() => advancedNavItems.value.some(([routeName]) => routeName === props.navPage))

const navCounts = computed<Record<string, number>>(() => {
  const risks = visibleRisks()

  return {
    tasks: (myTasks() || []).filter((task) => task.code).length,
    register: risks.length,
    toprisk: risks.filter(isAboveAppetite).length,
    approval: risks.filter((risk: any) => risk.st === 'Submitted' || risk.st === 'Reviewed').length,
  }
})

function visibleNavItems(navItems: [string, string][]) {
  return navItems.filter(([routeName]) => !isNavHidden(routeName))
}
</script>

<template>
  <aside>
    <div class="brand">
      <b>{{ TITLE }}</b>
      <small>v{{ VERSION }}</small>
    </div>

    <div class="ent">
      {{ localize(registerState.org[0].n) }}
      <small>
        {{ registerState.lang === 'id' ? 'Entitas demo' : 'Demo entity' }}
        · FY 2026 ·
        {{ registerState.std === 'iso' ? 'ISO 31000' : (registerState.lang === 'id' ? '5 level' : '5 levels') }}
      </small>
    </div>

    <nav v-if="isSimpleMode()">
      <RouterLink
        v-for="[routeName, iconName, label] in SIMPLE_NAVIGATION"
        :key="routeName"
        :to="'/' + routeName"
        :class="{ on: navPage === routeName }"
      >
        <Icon :name="iconName" />
        <span>{{ pickLanguage(label) }}</span>
        <span
          v-if="navCounts[routeName]"
          class="n"
        >{{ navCounts[routeName] }}</span>
      </RouterLink>

      <details
        class="navx"
        :open="isAdvancedOpen"
      >
        <summary class="navh">{{ pickLanguage('Advanced|Lanjutan') }}</summary>
        <RouterLink
          v-for="[routeName, iconName] in advancedNavItems"
          :key="routeName"
          :to="'/' + routeName"
          :class="{ on: navPage === routeName }"
        >
          <Icon :name="iconName" />
          <span>{{ routeName === 'treatment' ? treatmentTerm() : translate(routeName) }}</span>
        </RouterLink>
      </details>
    </nav>

    <nav v-else>
      <template
        v-for="[groupKey, navItems] in NAVIGATION"
        :key="groupKey"
      >
        <div class="navh">
          {{ translate(groupKey) }}
        </div>
        <RouterLink
          v-for="[routeName, iconName] in visibleNavItems(navItems)"
          :key="routeName"
          :to="'/' + routeName"
          :class="{ on: navPage === routeName }"
        >
          <Icon :name="iconName" />
          <span>{{ routeName === 'treatment' ? treatmentTerm() : translate(routeName) }}</span>
          <span
            v-if="navCounts[routeName]"
            class="n"
          >{{ navCounts[routeName] }}</span>
        </RouterLink>
      </template>
    </nav>

    <div class="me">
      <label for="actas">{{ translate('actas') }}</label>
      <select
        id="actas"
        v-model="registerState.actas"
        class="w-full"
      >
        <option
          v-for="user in registerState.users"
          :key="user.id"
          :value="user.id"
        >
          {{ user.n }} · {{ roleName(user.r) }}
        </option>
      </select>
      <AppButton
        size="small"
        class="w-full mt-2 justify-center"
        @click="viewState.resetOpen = true"
      >
        {{ translate('resetDemo') }}
      </AppButton>
    </div>
  </aside>
</template>
