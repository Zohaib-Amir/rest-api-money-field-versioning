// Money is an integer count of the currency's minor unit (cents for USD).
// All arithmetic stays in integers. Conversion to a decimal number happens
// only at the edges: the v1 response and on-screen formatting.

// Digits after the decimal point, per ISO 4217. Only the currencies used here.
export const MINOR_UNIT_DIGITS = { USD: 2, EUR: 2, JPY: 0 } as const

export type Currency = keyof typeof MINOR_UNIT_DIGITS

export interface Money {
  amount: number // integer, in minor units
  currency: Currency
}

export function money(amount: number, currency: Currency): Money {
  if (!Number.isSafeInteger(amount)) {
    throw new RangeError(`amount must be an integer number of minor units, got ${amount}`)
  }
  return { amount, currency }
}

export function multiply(price: Money, quantity: number): Money {
  if (!Number.isSafeInteger(quantity)) throw new RangeError(`quantity must be an integer, got ${quantity}`)
  return money(price.amount * quantity, price.currency)
}

export function sum(values: Money[], currency: Currency): Money {
  return values.reduce((total, value) => {
    if (value.currency !== currency) throw new Error(`cannot add ${value.currency} to ${currency}`)
    return money(total.amount + value.amount, currency)
  }, money(0, currency))
}

// One division of an exact integer, so 30 cents becomes 0.3 and not
// 0.30000000000000004. Do not do further arithmetic on the result.
export function toDecimal(value: Money): number {
  return value.amount / 10 ** MINOR_UNIT_DIGITS[value.currency]
}
