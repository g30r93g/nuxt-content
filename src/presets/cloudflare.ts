import { addServerHandler, addTemplate } from '@nuxt/kit'
import { join } from 'pathe'
import { logger } from '../utils/dev'
import { definePreset } from '../utils/preset'
import { collectionDumpTemplate, serverOnlyDatabaseCompressedDumpTemplate } from '../utils/templates'

export default definePreset({
  name: 'cloudflare',
  setup(_options, _nuxt, { resolver, manifest }) {
    manifest.collections.map((collection) => {
      if (collection.serverOnly) {
        return
      }
      addServerHandler({
        route: `/__nuxt_content/${collection.name}/sql_dump.txt`,
        handler: resolver.resolve('./runtime/presets/cloudflare/database-handler'),
      })
    })
  },
  async setupNitro(nitroConfig, { manifest }) {
    if (nitroConfig.runtimeConfig?.content?.database?.type === 'sqlite') {
      logger.warn('Deploying to Cloudflare requires using D1 database, switching to D1 database with binding `DB`.')
      nitroConfig.runtimeConfig!.content!.database = { type: 'd1', bindingName: 'DB' }
    }

    nitroConfig.publicAssets ||= []
    nitroConfig.alias = nitroConfig.alias || {}
    nitroConfig.handlers ||= []

    // Add raw content dump
    manifest.collections.map(async (collection) => {
      if (!collection.private && !collection.serverOnly) {
        addTemplate(collectionDumpTemplate(collection.name, manifest))
      }
    })

    // Add raw content dump to public assets
    nitroConfig.publicAssets.push({ dir: join(nitroConfig.buildDir!, 'content', 'raw'), maxAge: 60 })

    // Bundle the dump of server-only collections inside the worker as they are not served as public assets
    nitroConfig.alias['#content/dump'] = addTemplate(serverOnlyDatabaseCompressedDumpTemplate(manifest)).dst
  },

})
