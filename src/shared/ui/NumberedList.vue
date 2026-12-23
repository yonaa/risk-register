<script setup lang="ts">
/** Numbered list of a risk's repeatable items (causes, controls, indicators, impact items); a dash when empty. */
defineProps<{ items: any[] }>()
</script>

<template>
  <ol
    v-if="items.length"
    class="nl"
  >
    <li
      v-for="(item, itemIndex) in items"
      :key="itemIndex"
    >
      <slot :item="item">{{ item }}</slot>
    </li>
  </ol>
  <template v-else>—</template>
</template>
