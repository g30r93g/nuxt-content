import { defineCollection, defineContentConfig } from '@nuxt/content'

export default defineContentConfig({
  collections: {
    docs: defineCollection({
      type: 'page',
      source: 'docs/**',
    }),
    secret: defineCollection({
      type: 'page',
      source: 'secret/**',
      serverOnly: true,
    }),
  },
})
