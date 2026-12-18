import { describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'
import { money, multiply, sum, toDecimal } from '../src/money.js'
import { findOrder, orderTotal } from '../src/orders.js'
import { toV1Order } from '../src/v1-adapter.js'

describe('money in integer minor units', () => {
  it('a cart of 0.10 + 0.20 is 30 cents, and v1 shows a total of 0.3', async () => {
    expect(0.1 + 0.2).toBe(0.30000000000000004) // what v1 returned when it summed floats

    const cart = findOrder('ord_1002')!
    expect(cart.items.map((item) => item.unitPrice.amount)).toEqual([10, 20])
    expect(orderTotal(cart)).toEqual({ amount: 30, currency: 'USD' })
    expect(toV1Order(cart)?.total).toBe(0.3)

    const res = await buildApp().inject({ method: 'GET', url: '/v1/orders/ord_1002' })
    expect(res.json().total).toBe(0.3)
    expect(res.body).not.toContain('0.30000000000000004')
  })

  it('does not accumulate float error over many additions', () => {
    let floatTotal = 0
    for (let i = 0; i < 1000; i++) floatTotal += 0.1
    expect(floatTotal).not.toBe(100)

    const cents = sum(Array.from({ length: 1000 }, () => money(10, 'USD')), 'USD')
    expect(cents).toEqual({ amount: 10000, currency: 'USD' })
    expect(toDecimal(cents)).toBe(100)
  })

  it('multiplies by quantity in integers', () => {
    expect(multiply(money(333, 'USD'), 3)).toEqual({ amount: 999, currency: 'USD' })
  })

  it('rejects fractional minor units and fractional quantities', () => {
    expect(() => money(12.5, 'USD')).toThrow(RangeError)
    expect(() => multiply(money(100, 'USD'), 1.5)).toThrow(RangeError)
  })

  it('refuses to add different currencies', () => {
    expect(() => sum([money(100, 'USD'), money(100, 'EUR')], 'USD')).toThrow('cannot add EUR to USD')
  })

  it('uses the currency exponent: JPY has no minor unit', () => {
    expect(toDecimal(money(1250, 'JPY'))).toBe(1250)
    expect(toDecimal(money(1250, 'USD'))).toBe(12.5)
  })
})
