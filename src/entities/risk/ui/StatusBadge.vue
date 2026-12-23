<script setup lang="ts">
/** Approval status: Draft / Submitted / Reviewed / Approved / Returned. */
import { APPROVAL_COLORS } from '../model/kri'
import { translate } from '../model/localization'

defineProps<{ status: string }>()
</script>

<template>
  <span class="badge" :style="{ color: APPROVAL_COLORS[status] }">{{ translate(status) }}</span>
</template>
