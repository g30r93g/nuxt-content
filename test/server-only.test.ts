import fs from 'node:fs/promises'
import { createResolver } from '@nuxt/kit'
import { setup, $fetch, fetch } from '@nuxt/test-utils'
import { afterAll, describe, expect, test } from 'vitest'
import { initiateValidatorsContext } from '../src/utils/dependencies'

const resolver = createResolver(import.meta.url)

async function cleanup() {
  await fs.rm(resolver.resolve('./fixtures/server-only/node_modules'), { recursive: true, force: true })
  await fs.rm(resolver.resolve('./fixtures/server-only/.nuxt'), { recursive: true, force: true })
  await fs.rm(resolver.resolve('./fixtures/server-only/.data'), { recursive: true, force: true })
}

describe('server-only collections', async () => {
  await initiateValidatorsContext()

  await cleanup()
  afterAll(async () => {
    await cleanup()
  })

  await setup({
    rootDir: resolver.resolve('./fixtures/server-only'),
    dev: true,
  })

  describe('SQL dump', () => {
    test('is served for regular collections', async () => {
      const response = await fetch('/__nuxt_content/docs/sql_dump.txt')
      expect(response.status).toBe(200)
      expect(await response.text()).toBeTruthy()
    })

    test('is not served for server-only collections', async () => {
      const response = await fetch('/__nuxt_content/secret/sql_dump.txt')
      expect(response.status).toBe(404)
    })
  })

  describe('query endpoint', () => {
    test('still answers queries for server-only collections', async () => {
      const rows = await $fetch<Array<{ path: string }>>('/__nuxt_content/secret/query', {
        method: 'POST',
        body: { sql: 'SELECT * FROM _content_secret ORDER BY stem ASC' },
      })

      expect(rows).toHaveLength(1)
      expect(rows[0]?.path).toBe('/secret/hidden')
    })
  })

  describe('server-side queryCollection', () => {
    test('is unchanged for server-only collections', async () => {
      const doc = await $fetch<{ path: string, title: string }>('/api/secret')

      expect(doc).toBeDefined()
      expect(doc.path).toBe('/secret/hidden')
      expect(doc.title).toBe('Hidden page')
    })
  })
})
