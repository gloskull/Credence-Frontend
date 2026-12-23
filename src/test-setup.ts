import '@testing-library/jest-dom'
import { afterEach, beforeEach, vi } from 'vitest'
import './i18n/config'
import {
  resetApiRateLimiter,
  resetRateLimitNotice,
  resetIdentityEpoch,
  resetReplayEntries,
} from './api/client'
import { clearApiQueryCache } from './hooks/useApiQuery'
import { __resetOfflineOutboxForTests } from './lib/offlineOutbox'
import { resetWalletAdapters } from './lib/wallet/registry'
import { resetFreighterModuleCache } from './lib/freighterClient'

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      throw new Error(`Unmocked fetch in test: ${String(input)}`)
    })
  )
})

afterEach(() => {
  // Reset module-level state before another test can observe it.
  clearApiQueryCache()
  resetIdentityEpoch()
  resetReplayEntries()
  __resetOfflineOutboxForTests()
  resetWalletAdapters()
  resetFreighterModuleCache()
  resetApiRateLimiter()
  resetRateLimitNotice()

  if (typeof window !== 'undefined') {
    window.localStorage.clear()
    window.sessionStorage.clear()
  }

  vi.useRealTimers()
  vi.unstubAllGlobals()
})

// Guard against Node-environment test files that share this setup file.
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })

  const createLocalStorage = (): Storage => {
    const store = new Map<string, string>()

    return {
      getItem(key: string) {
        return store.has(key) ? (store.get(key) ?? null) : null
      },
      setItem(key: string, value: string) {
        store.set(key, String(value))
      },
      removeItem(key: string) {
        store.delete(key)
      },
      clear() {
        store.clear()
      },
      key(index: number) {
        return Array.from(store.keys())[index] ?? null
      },
      get length() {
        return store.size
      },
    } as Storage
  }

  if (typeof window.localStorage === 'undefined') {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: createLocalStorage(),
    })
  }

  if (typeof globalThis.localStorage === 'undefined') {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      enumerable: true,
      writable: true,
      value: window.localStorage,
    })
  }

  // Polyfill ResizeObserver for components that use it (e.g. TooltipOnOverflow).
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class ResizeObserver {
      private callback: ResizeObserverCallback
      constructor(callback: ResizeObserverCallback) {
        this.callback = callback
      }
      observe() {
        Promise.resolve().then(() => {
          this.callback([], this)
        })
      }
      unobserve() {}
      disconnect() {}
    }
  }
}
