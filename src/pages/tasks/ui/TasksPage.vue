<script setup lang="ts">
/** My tasks (Simple mode nav): what is due for the person in "Acting as". */
import { computed } from 'vue'
import { TaskCard, translate, pickLanguage, currentUser, roleName, myTasks } from '@/entities/risk'

const hasTasks = computed(() => !!myTasks()?.length)
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('myTasks') }}</h1>
      <p class="sub">
        {{ currentUser().n }} · {{ roleName(currentUser().r) }} · {{ pickLanguage('switch person with Acting as|ganti orang lewat Bertindak sebagai') }}
      </p>
    </div>
  </div>

  <TaskCard v-if="hasTasks" />
  <p
    v-else
    class="mut"
  >
    {{ pickLanguage('Nothing due.|Tidak ada tugas.') }}
  </p>
</template>
