import Fastify from 'fastify'
import { v1DeprecationHeaders, v1Routes } from './v1.js'
import { v2Routes } from './v2.js'

export function buildApp() {
  const app = Fastify()

  // Every response under /v1, including 404s and errors, says v1 is deprecated.
  app.addHook('onSend', async (request, reply, payload) => {
    if (request.url.startsWith('/v1/')) reply.headers(v1DeprecationHeaders)
    return payload
  })

  app.register(v1Routes, { prefix: '/v1' })
  app.register(v2Routes, { prefix: '/v2' })
  return app
}
