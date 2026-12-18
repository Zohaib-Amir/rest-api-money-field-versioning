// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'
import { OrderTotal, type FetchOrder } from '../web/OrderTotal.js'

// The component reads from the real v2 route, called in-process,
// rather than from a hand-written fixture that could drift from the API.
const app = buildApp()
const fetchFromApi: FetchOrder = async (id) => {
  const res = await app.inject({ method: 'GET', url: `/v2/orders/${id}` })
  if (res.statusCode !== 200) throw new Error(`status ${res.statusCode}`)
  return res.json()
}

afterEach(cleanup)

describe('<OrderTotal>', () => {
  it('formats a v2 USD total of 1250 minor units as $12.50', async () => {
    render(<OrderTotal orderId="ord_1001" fetchOrder={fetchFromApi} />)
    expect(screen.getByText('Loading total...')).toBeTruthy()
    expect(await screen.findByText('Total: $12.50')).toBeTruthy()
  })

  it('formats 30 cents as $0.30', async () => {
    render(<OrderTotal orderId="ord_1002" fetchOrder={fetchFromApi} />)
    expect(await screen.findByText('Total: $0.30')).toBeTruthy()
  })

  it('uses the currency exponent: 1250 JPY is ¥1,250, not ¥12.50', async () => {
    render(<OrderTotal orderId="ord_1003" fetchOrder={fetchFromApi} />)
    expect(await screen.findByText('Total: ¥1,250')).toBeTruthy()
  })

  it('shows an error when the order cannot be loaded', async () => {
    render(<OrderTotal orderId="ord_missing" fetchOrder={fetchFromApi} />)
    expect((await screen.findByRole('alert')).textContent).toBe('Could not load the order total.')
  })
})
