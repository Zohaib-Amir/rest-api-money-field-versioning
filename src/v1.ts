import type { FastifyPluginAsync } from 'fastify'
import { findOrder } from './orders.js'
import { toV1Order } from './v1-adapter.js'

// Example policy dates for this demo, not a real schedule.
export const V1_DEPRECATED_AT = new Date('2026-12-18T00:00:00Z')
export const V1_SUNSET_AT = new Date('2027-06-30T23:59:59Z')

// Deprecation (RFC 9745) is a structured-field date: "@" + Unix seconds.
// Sunset (RFC 8594) is an HTTP-date.
export const v1DeprecationHeaders = {
  deprecation: `@${Math.floor(V1_DEPRECATED_AT.getTime() / 1000)}`,
  sunset: V1_SUNSET_AT.toUTCString(),
}

export const v1Routes: FastifyPluginAsync = async (app) => {
  app.get<{ Params: { id: string } }>('/orders/:id', async (request, reply) => {
    const order = findOrder(request.params.id)
    const body = order && toV1Order(order)
    if (!body) return reply.code(404).send({ error: 'order not found' })
    reply.header('link', `</v2/orders/${body.id}>; rel="successor-version"`)
    return body
  })
}
