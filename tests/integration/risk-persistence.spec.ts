import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { registerState, save } from '@/entities/risk'
import { EXCEL_HEADERS, excelRows } from '@/features/export-register'

const STORAGE_KEY = 'risk-register-v1'

describe('register persistence and export', () => {
  it('saves the register to localStorage', async () => {
    registerState.lang = 'id'
    save()
    await nextTick()

    const savedState = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')

    expect(savedState.lang).toBe('id')
    expect(savedState.risks.length).toBe(registerState.risks.length)
  })

  it('exports one Excel row per risk with every column', () => {
    const exportedRows = excelRows()

    expect(exportedRows).toHaveLength(registerState.risks.length)
    expect(exportedRows[0]).toHaveLength(EXCEL_HEADERS.length)
  })
})
