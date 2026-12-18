import { describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'

describe('v2: GET /v2/orders/:id', () => {
  const app = buildApp()
  const get = (url: string) => app.inject({ method: 'GET', url })

  it('returns money as integer minor units plus currency', async () => {
    const res = await get('/v2/orders/ord_1001')
    expect(res.statusCode).toBe(200)
    expect(res.json()).toEqual({
      id: 'ord_1001',
      status: 'paid',
      createdAt: '2026-11-02T10:15:00Z',
      items: [{ sku: 'SIM-MUG', name: 'Mug (simulated)', quantity: 2, unitPrice: { amount: 625, currency: 'USD' } }],
      total: { amount: 1250, currency: 'USD' },
    })
  })

  it('is not marked deprecated', async () => {
    const res = await get('/v2/orders/ord_1001')
    expect(res.headers.deprecation).toBeUndefined()
    expect(res.headers.sunset).toBeUndefined()
  })

  it('serves non-USD orders that v1 cannot describe', async () => {
    const v2 = await get('/v2/orders/ord_1003')
    expect(v2.json().total).toEqual({ amount: 1250, currency: 'JPY' })

    const v1 = await get('/v1/orders/ord_1003')
    expect(v1.statusCode).toBe(404)
  })

  it('agrees with v1 on every USD order', async () => {
    for (const id of ['ord_1001', 'ord_1002']) {
      const v1 = (await get(`/v1/orders/${id}`)).json()
      const v2 = (await get(`/v2/orders/${id}`)).json()
      expect(v1.total).toBe(v2.total.amount / 100)
      expect(v1.items.map((i: { price: number }) => i.price)).toEqual(
        v2.items.map((i: { unitPrice: { amount: number } }) => i.unitPrice.amount / 100),
      )
    }
  })

  it('returns 404 for an unknown order', async () => {
    expect((await get('/v2/orders/ord_missing')).statusCode).toBe(404)
  })
})
