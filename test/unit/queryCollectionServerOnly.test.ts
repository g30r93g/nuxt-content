import { describe, expect, it, vi, beforeEach } from 'vitest'
import { queryCollection, useSearchCollection } from '../../src/runtime/client'
import { fetchQuery } from '../../src/runtime/internal/api'
import { loadDatabaseAdapter } from '../../src/runtime/internal/database.client'

vi.mock('../../src/runtime/internal/api', () => ({
  fetchQuery: vi.fn(async () => []),
}))

vi.mock('../../src/runtime/internal/database.client', () => ({
  loadDatabaseAdapter: vi.fn(() => ({
    all: vi.fn(async () => []),
    first: vi.fn(async () => null),
    exec: vi.fn(async () => undefined),
  })),
}))

describe('queryCollection on client', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Ensure the WASM branch is available in the test environment
    Object.defineProperty(window, 'WebAssembly', { value: globalThis.WebAssembly || {}, configurable: true })
  })

  it('uses the client-side WASM database for regular collections', async () => {
    await queryCollection('test' as never).all()

    expect(loadDatabaseAdapter).toHaveBeenCalledWith('test')
    expect(fetchQuery).not.toHaveBeenCalled()
  })

  it('queries server-only collections through the server endpoint', async () => {
    await queryCollection('secret' as never).all()

    expect(fetchQuery).toHaveBeenCalledTimes(1)
    expect(fetchQuery).toHaveBeenCalledWith(undefined, 'secret', expect.stringContaining('SELECT'))
    expect(loadDatabaseAdapter).not.toHaveBeenCalled()
  })
})

describe('useSearchCollection with server-only collection', () => {
  it('rejects with a helpful error instead of loading the client database', async () => {
    const { search } = useSearchCollection('secret' as never, { immediate: false })

    await expect(search('anything')).rejects.toThrow(/server-only/)
    expect(loadDatabaseAdapter).not.toHaveBeenCalled()
  })
})
