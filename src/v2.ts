import type { FastifyPluginAsync } from 'fastify'
import type { Money } from './money.js'
import { findOrder, orderTotal, type Order } from './orders.js'

// v2 sends money as { amount, currency }, with amount in integer minor units.
export interface V2Order {
  id: string
  status: Order['status']
  createdAt: string
  items: { sku: string; name: string; quantity: number; unitPrice: Money }[]
  total: Money
}

export function toV2Order(order: Order): V2Order {
  return {
    id: order.id,
    status: order.status,
    createdAt: order.createdAt,
    items: order.items.map(({ sku, name, quantity, unitPrice }) => ({ sku, name, quantity, unitPrice })),
    total: orderTotal(order),
  }
}

export const v2Routes: FastifyPluginAsync = async (app) => {
  app.get<{ Params: { id: string } }>('/orders/:id', async (request, reply) => {
    const order = findOrder(request.params.id)
    if (!order) return reply.code(404).send({ error: 'order not found' })
    return toV2Order(order)
  })
}
