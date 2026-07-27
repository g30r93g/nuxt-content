import { gunzipSync, gzipSync } from 'node:zlib'
import { describe, expect, it, vi } from 'vitest'
import { checkAndImportDatabaseIntegrity } from '../../src/runtime/internal/database.server'
import { fetchDatabase } from '../../src/runtime/internal/api'
// @ts-expect-error mock module exposes the recorded calls
import { prepareCalls } from '#content/adapter'

vi.mock('../../src/runtime/internal/api', () => ({
  fetchDatabase: vi.fn(async () => gzipSync(JSON.stringify([
    'CREATE TABLE IF NOT EXISTS _content_test (id TEXT PRIMARY KEY); -- structure',
  ])).toString('base64')),
}))

// `DecompressionStream` is not functional in the test environment
vi.mock('../../src/runtime/internal/dump', () => ({
  decompressSQLDump: vi.fn(async (base64Str: string) => JSON.parse(gunzipSync(Buffer.from(base64Str, 'base64')).toString())),
}))

const config = {
  databaseVersion: 'v1',
  database: { type: 'sqlite', filename: ':memory:' },
  localDatabase: { type: 'sqlite', filename: ':memory:' },
} as never

describe('server database hydration', () => {
  it('fetches the dump of regular collections from the dump route', async () => {
    await checkAndImportDatabaseIntegrity({} as never, 'test', config)

    expect(fetchDatabase).toHaveBeenCalledWith(expect.anything(), 'test')
  })

  it('loads the bundled dump of server-only collections without fetching', async () => {
    vi.mocked(fetchDatabase).mockClear()

    await checkAndImportDatabaseIntegrity({} as never, 'secret', config)

    expect(fetchDatabase).not.toHaveBeenCalled()
    expect(prepareCalls).toContain('INSERT INTO _content_secret VALUES (\'hidden\');')
  })
})
