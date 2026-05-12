import '@testing-library/jest-dom'
import { beforeEach } from 'vitest'

// ── localStorage mock (jsdom 29 + Vitest 4 may expose a broken localStorage) ──
const _store = new Map<string, string>()

const localStorageMock: Storage = {
  getItem: (key: string): string | null => _store.get(key) ?? null,
  setItem: (key: string, value: string): void => { _store.set(key, String(value)) },
  removeItem: (key: string): void => { _store.delete(key) },
  clear: (): void => { _store.clear() },
  get length(): number { return _store.size },
  key: (index: number): string | null => [..._store.keys()][index] ?? null,
}

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
})

// Clear storage between every test so Zustand persist doesn't leak state
beforeEach(() => { _store.clear() })

// ── ResizeObserver mock (required by Recharts ResponsiveContainer) ────────────
class ResizeObserverMock implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

globalThis.ResizeObserver = ResizeObserverMock
