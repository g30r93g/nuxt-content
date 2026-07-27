import { createError, eventHandler } from 'h3'

/**
 * Dump of server-only collections is not exposed.
 */
export default eventHandler(() => {
  throw createError({ statusCode: 404 })
})
