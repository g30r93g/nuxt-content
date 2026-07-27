import { resolve } from 'node:path'
import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  resolve: {
    alias: {
      'bun:test': resolve('./test/mock/bun-test-stub.ts'),
    },
  },
  test: {
    environment: 'nuxt',
    alias: {
      '#content/manifest': resolve('./test/mock/content-manifest.ts'),
      '#content/dump': resolve('./test/mock/content-dump.ts'),
      '#content/adapter': resolve('./test/mock/database-adapter.ts'),
      '#content/local-adapter': resolve('./test/mock/database-adapter.ts'),
    },
    include: ['test/**/*.test.ts'],
    exclude: [
      './test/bun.test.ts',
      '**/.data/**',
      '**/node_modules/**',
      '**/dist/**',
      '**/cypress/**',
      '**/.{idea,git,cache,output,temp}/**',
      '**/{karma,rollup,webpack,vite,vitest,jest,ava,babel,nyc,cypress,tsup,build}.config.*',
    ],
  },
})
