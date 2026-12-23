<script setup lang="ts">
/** Dashed "Library" box: pick a ready entry, then adjust. items: [value, label, group?]. Emits the picked value. */
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { Icon } from '@/shared/ui'
import { useRiskStore } from '@/entities/risk'

const props = defineProps<{ items: any[] }>()
const emit = defineEmits<{ pick: [value: string] }>()

const riskStore = useRiskStore()
const { registerState } = storeToRefs(riskStore)

const groups = computed(() => {
  if (props.items[0]?.[2] == null) {
    return null
  }

  return [...new Set(props.items.map((item) => item[2]))]
})

const itemsInGroup = (group: string) => props.items.filter((item) => item[2] === group)

/** Emits the pick and resets the select, so the same entry can be picked again. */
function onSelect(event: Event) {
  const select = event.target as HTMLSelectElement

  if (select.value) {
    emit('pick', select.value)
  }

  select.value = ''
}
</script>

<template>
  <div
    v-if="items.length"
    class="lib"
  >
    <span class="sm mut nw"><Icon name="library" /> Library</span>
    <select
      aria-label="Library"
      @change="onSelect"
    >
      <option value="">
        {{ registerState.lang === 'id' ? '— pilih lalu sesuaikan —' : '— pick, then adjust —' }} ({{ items.length }})
      </option>
      <template v-if="!groups">
        <option
          v-for="item in items"
          :key="item[0]"
          :value="item[0]"
        >
          {{ item[1] }}
        </option>
      </template>
      <template v-else>
        <optgroup
          v-for="group in groups"
          :key="group"
          :label="group"
        >
          <option
            v-for="item in itemsInGroup(group)"
            :key="item[0]"
            :value="item[0]"
          >
            {{ item[1] }}
          </option>
        </optgroup>
      </template>
    </select>
  </div>
</template>
