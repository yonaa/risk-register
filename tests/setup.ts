/**
 * Node 22+ ships its own (empty, file-less) localStorage global that hides jsdom's.
 * Point the global back at jsdom's storage so app code and tests share one store.
 */
Object.defineProperty(globalThis, 'localStorage', {
  value: window.localStorage ?? new (class MemoryStorage {
    private entries = new Map<string, string>()
    getItem(key: string) { return this.entries.get(key) ?? null }
    setItem(key: string, value: string) { this.entries.set(key, String(value)) }
    removeItem(key: string) { this.entries.delete(key) }
    clear() { this.entries.clear() }
  })(),
  configurable: true,
})
