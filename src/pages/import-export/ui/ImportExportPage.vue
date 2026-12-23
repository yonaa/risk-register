<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRiskStore, translate, hasPermission, logAudit, toast, copyToClipboard, toTsv, navigateTo } from '@/entities/risk'
import { EXCEL_HEADERS, excelRows } from '@/features/export-register'
import { AppButton, Icon } from '@/shared/ui'
import { parseImport, importRows } from '../model/import-export.model'

const riskStore = useRiskStore()
const { registerState, viewState } = storeToRefs(riskStore)

const importText = ref('')

const isIndonesian = computed(() => registerState.value.lang === 'id')
const canConfigure = computed(() => hasPermission('conf'))
const noPermissionTitle = computed(() => (canConfigure.value ? undefined : translate('noPerm')))
const exportText = computed(() => toTsv(EXCEL_HEADERS, excelRows()))
const validRowCount = computed(() => viewState.value.importPreview?.ok.length ?? 0)

const validateImport = () => {
  viewState.value.importPreview = parseImport(importText.value)
}

function confirmImport() {
  const count = validRowCount.value

  importRows(viewState.value.importPreview.ok)
  logAudit('Import', count + ' rows')
  toast(count + ' ✓')
  viewState.value.importPreview = null
  navigateTo('register')
}

function onFileSelected(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]

  if (!file) {
    return
  }

  file.text().then((text) => {
    importText.value = text
    viewState.value.importPreview = parseImport(text)
  })
}

const copyAuditTrail = () => {
  const rows = registerState.value.audit.map((entry: any) => [entry.t, entry.u, entry.a, entry.d])

  copyToClipboard(toTsv(['Waktu', 'Pengguna', 'Aksi', 'Detail'], rows))
}
</script>

<template>
  <div class="top">
    <div>
      <h1>{{ translate('io') }}</h1>
      <p class="sub">{{ translate('ioSub') }}</p>
    </div>

    <AppButton
      variant="danger"
      @click="viewState.resetOpen = true"
    >
      {{ translate('resetDemo') }}
    </AppButton>
  </div>

  <div class="grid g2">
    <div class="card">
      <h2>{{ translate('exp') }}</h2>

      <p class="sm mut">
        Risk Input · 38 {{ isIndonesian ? 'kolom' : 'columns' }} · {{ registerState.risks.length }} {{ isIndonesian ? 'baris' : 'rows' }}
      </p>

      <AppButton
        variant="primary"
        @click="copyToClipboard(exportText)"
      >
        <Icon name="sheet" />{{ translate('copyXl') }}
      </AppButton>
      {{ ' ' }}
      <AppButton @click="copyAuditTrail">
        {{ translate('audit') }}
      </AppButton>

      <textarea
        id="xout"
        readonly
        class="mt-3 min-h-[160px] text-[12px]"
        :value="exportText"
      ></textarea>
    </div>

    <div class="card">
      <h2>{{ translate('imp') }}</h2>

      <p class="sm mut">{{ translate('pasteHere') }}</p>

      <textarea
        id="xin"
        v-model="importText"
        class="min-h-[120px] text-[12px]"
      ></textarea>

      <div class="flex gap-2 flex-wrap mt-2">
        <input
          id="xfile"
          type="file"
          accept=".csv,.tsv,.txt"
          @change="onFileSelected"
        >

        <AppButton
          :disabled="!canConfigure"
          :title="noPermissionTitle"
          @click="validateImport"
        >
          {{ translate('validate') }}
        </AppButton>

        <AppButton
          variant="primary"
          :disabled="!canConfigure || !validRowCount"
          :title="noPermissionTitle"
          @click="confirmImport"
        >
          {{ translate('doImport') }}{{ viewState.importPreview ? ' (' + validRowCount + ')' : '' }}
        </AppButton>
      </div>

      <div
        v-if="viewState.importPreview"
        class="scroll mt-[10px]"
      >
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{{ translate('code') }}</th>
              <th>{{ translate('status') }}</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(row, rowIndex) in viewState.importPreview.all"
              :key="rowIndex"
            >
              <td>{{ rowIndex + 1 }}</td>
              <td>{{ row.code }}</td>
              <td :class="{ 'text-err': row.err, 'text-ok': !row.err }">
                {{ row.err || 'OK' }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
