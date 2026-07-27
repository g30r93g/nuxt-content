import { describe, expect, test } from 'vitest'
import { resolveCollection, defineCollection } from '../../src/utils/collection'

describe('resolveCollection', () => {
  test('Page without custom schema', () => {
    const collection = defineCollection({
      type: 'page',
      source: 'pages/**',
    })
    const resolvedCollection = resolveCollection('invalid-name', collection)
    expect(resolvedCollection).toBeUndefined()
  })

  test('Collection is not server-only by default', () => {
    const collection = defineCollection({
      type: 'page',
      source: 'pages/**',
    })
    const resolvedCollection = resolveCollection('pages', collection)
    expect(resolvedCollection?.serverOnly).toBe(false)
  })

  test('Collection defined with `serverOnly: true` is resolved as server-only', () => {
    const collection = defineCollection({
      type: 'page',
      source: 'pages/**',
      serverOnly: true,
    })
    const resolvedCollection = resolveCollection('pages', collection)
    expect(resolvedCollection?.serverOnly).toBe(true)
  })
})
