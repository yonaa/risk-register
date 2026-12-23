<script setup lang="ts">
/** Lucide icons by kebab name. Add new names to the map when a screen needs one. */
import { Activity, ArrowLeftRight, BookOpen, Building2, FilePen, FileText, Flame, Gauge, Grid3x3, History, Landmark, LayoutDashboard, Library, ListChecks, Network, ShieldCheck, SlidersHorizontal, Stamp, TrendingDown, Users, Copy, Info, Lock, Plus, Save, Sheet, X } from 'lucide-vue-next'

const ICONS: Record<string, any> = {
  activity: Activity,
  'arrow-left-right': ArrowLeftRight,
  'book-open': BookOpen,
  'building-2': Building2,
  'file-pen': FilePen,
  'file-text': FileText,
  flame: Flame,
  gauge: Gauge,
  'grid-3x3': Grid3x3,
  history: History,
  landmark: Landmark,
  'layout-dashboard': LayoutDashboard,
  library: Library,
  'list-checks': ListChecks,
  network: Network,
  'shield-check': ShieldCheck,
  'sliders-horizontal': SlidersHorizontal,
  stamp: Stamp,
  'trending-down': TrendingDown,
  users: Users,
  copy: Copy,
  info: Info,
  lock: Lock,
  plus: Plus,
  save: Save,
  sheet: Sheet,
  x: X,
}

defineProps<{ name: string }>()
</script>

<template>
  <component :is="ICONS[name]" class="ico" aria-hidden="true" />
</template>
