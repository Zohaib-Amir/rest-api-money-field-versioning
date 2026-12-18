import { toDecimal } from './money.js'
import { orderTotal, type Order } from './orders.js'

// The v1 wire shape, unchanged since v1 shipped. Prices are decimal US dollars.
export interface V1Order {
  id: string
  status: Order['status']
  createdAt: string
  items: { sku: string; name: string; quantity: number; price: number }[]
  total: number
}

// Maps the current domain model to the v1 shape. v1 has no currency field and
// every v1 client reads amounts as US dollars, so a non-USD order cannot be
// shown in v1 at all: returning it would show 1250 JPY as $1,250.00.
export function toV1Order(order: Order): V1Order | undefined {
  if (order.currency !== 'USD') return undefined
  return {
    id: order.id,
    status: order.status,
    createdAt: order.createdAt,
    items: order.items.map((item) => ({
      sku: item.sku,
      name: item.name,
      quantity: item.quantity,
      price: toDecimal(item.unitPrice),
    })),
    total: toDecimal(orderTotal(order)),
  }
}
