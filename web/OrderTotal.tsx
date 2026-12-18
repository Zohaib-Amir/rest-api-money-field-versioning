import { useEffect, useState } from 'react'
import { MINOR_UNIT_DIGITS, toDecimal, type Money } from '../src/money.js'

// The part of the v2 order this component reads.
export type FetchOrder = (id: string) => Promise<{ total: Money }>

const fetchV2Order: FetchOrder = async (id) => {
  const res = await fetch(`/v2/orders/${encodeURIComponent(id)}`)
  if (!res.ok) throw new Error(`GET /v2/orders/${id} returned ${res.status}`)
  return res.json()
}

// The amount is in minor units, so the currency decides where the decimal point
// goes: 1250 USD is $12.50 but 1250 JPY is ¥1,250.
export function formatMoney(value: Money, locale = 'en-US'): string {
  const digits = MINOR_UNIT_DIGITS[value.currency]
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: value.currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(toDecimal(value))
}

export function OrderTotal({ orderId, fetchOrder = fetchV2Order }: { orderId: string; fetchOrder?: FetchOrder }) {
  const [state, setState] = useState<{ total?: Money; failed?: boolean }>({})

  useEffect(() => {
    let current = true
    setState({})
    fetchOrder(orderId).then(
      (order) => current && setState({ total: order.total }),
      () => current && setState({ failed: true }),
    )
    return () => {
      current = false
    }
  }, [orderId, fetchOrder])

  if (state.failed) return <span role="alert">Could not load the order total.</span>
  if (!state.total) return <span>Loading total...</span>
  return <span>Total: {formatMoney(state.total)}</span>
}
