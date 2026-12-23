<script setup lang="ts">
/** "My tasks" for the acting role. Draft/Returned open the Assess wizard, the rest open the risk page. */
import { computed } from 'vue'
import { translate, roleName } from '../model/localization'
import { currentUser } from '../model/lookups'
import { myTasks, type RiskTask } from '../model/tasks'
import { openRisk, editRisk } from '../model/navigation'

const VISIBLE_TASK_LIMIT = 8

const tasks = computed(() => myTasks())

function openTask(task: RiskTask) {
  if (!task.code) {
    return
  }

  if (task.pg === 'input') {
    editRisk(task.code)
  } else {
    openRisk(task.code)
  }
}
</script>

<template>
  <div
    v-if="tasks"
    class="card mb-[14px]"
  >
    <h2>
      {{ translate('myTasks') }}
      <span class="pill">{{ tasks.filter((task) => task.code).length }}</span>
      <span class="sm dim">{{ currentUser().n }} · {{ roleName(currentUser().r) }}</span>
    </h2>

    <div
      v-if="tasks.length"
      class="chk"
    >
      <ul>
        <li
          v-for="(task, taskIndex) in tasks.slice(0, VISIBLE_TASK_LIMIT)"
          :key="taskIndex"
        >
          <span
            v-if="task.code"
            class="chip"
            role="link"
            tabindex="0"
            @click="openTask(task)"
          >{{ task.code }}</span>
          <span class="flex-1">{{ task.txt }}</span>
          <RouterLink
            :to="'/' + task.pg"
            class="sm"
          >
            {{ translate('goto') }}
          </RouterLink>
        </li>
      </ul>
    </div>

    <p
      v-if="tasks.length > VISIBLE_TASK_LIMIT"
      class="sm dim"
    >
      +{{ tasks.length - VISIBLE_TASK_LIMIT }} {{ translate('more2') }}
    </p>
    <p
      v-if="!tasks.length"
      class="sm mut"
    >
      {{ translate('noTasks') }}
    </p>
  </div>
</template>
