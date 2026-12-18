// Used only by `npm run demo:break`. vitest.config.ts swaps this file in for
// src/v1-adapter.ts. It renames `total` to `grandTotal`: a change that looks
// like a harmless cleanup in review, but breaks every v1 client that reads `total`.
import { toV1Order as realToV1Order } from '../src/v1-adapter.js'
import type { Order } from '../src/orders.js'

export function toV1Order(order: Order) {
  const body = realToV1Order(order)
  if (!body) return undefined
  const { total, ...rest } = body
  return { ...rest, grandTotal: total }
}
