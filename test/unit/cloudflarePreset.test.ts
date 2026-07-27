import { describe, expect, test, vi, beforeEach } from 'vitest'
import type { NitroConfig } from 'nitropack'
import type { Resolver } from '@nuxt/kit'
import { addServerHandler, addTemplate } from '@nuxt/kit'
import cloudflarePreset from '../../src/presets/cloudflare'
import type { Manifest } from '../../src/types/manifest'

vi.mock(import('@nuxt/kit'), async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    addServerHandler: vi.fn(),
    addTemplate: vi.fn(() => ({ dst: '/build/content/template.mjs' })),
  }
})

const resolver = { resolve: (p: string) => p } as unknown as Resolver

const manifest = {
  collections: [
    { name: 'docs', serverOnly: false },
    { name: 'secret', serverOnly: true },
  ],
  dump: {},
} as unknown as Manifest

describe('cloudflare preset with server-only collections', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('does not register the dump route for server-only collections', async () => {
    await cloudflarePreset.setup!({} as never, {} as never, { resolver, manifest })

    const routes = vi.mocked(addServerHandler).mock.calls.map(([handler]) => handler.route)
    expect(routes).toContain('/__nuxt_content/docs/sql_dump.txt')
    expect(routes).not.toContain('/__nuxt_content/secret/sql_dump.txt')
  })

  test('keeps server-only collections out of the public dump assets', async () => {
    const nitroConfig = {
      runtimeConfig: { content: { database: { type: 'd1', bindingName: 'DB' } } },
      buildDir: '/build',
    } as unknown as NitroConfig

    await cloudflarePreset.setupNitro(nitroConfig, { manifest, resolver } as never)

    const templates = vi.mocked(addTemplate).mock.calls.map(([template]) => (template as { filename: string }).filename)
    expect(templates).toContain('content/raw/dump.docs.sql')
    expect(templates).not.toContain('content/raw/dump.secret.sql')
  })

  test('bundles the dump of server-only collections for direct import', async () => {
    const nitroConfig = {
      runtimeConfig: { content: { database: { type: 'd1', bindingName: 'DB' } } },
      buildDir: '/build',
    } as unknown as NitroConfig

    await cloudflarePreset.setupNitro(nitroConfig, { manifest, resolver } as never)

    expect(nitroConfig.alias!['#content/dump']).toBeDefined()
  })
})
