import { money, multiply, sum, type Currency, type Money } from './money.js'

export interface OrderItem {
  sku: string
  name: string
  quantity: number
  unitPrice: Money
}

export interface Order {
  id: string
  status: 'pending' | 'paid' | 'shipped'
  createdAt: string
  currency: Currency
  items: OrderItem[]
}

// Simulated sample data. These are not real orders, customers or products.
const orders: Order[] = [
  {
    id: 'ord_1001',
    status: 'paid',
    createdAt: '2026-11-02T10:15:00Z',
    currency: 'USD',
    items: [{ sku: 'SIM-MUG', name: 'Mug (simulated)', quantity: 2, unitPrice: money(625, 'USD') }],
  },
  {
    id: 'ord_1002',
    status: 'pending',
    createdAt: '2026-11-03T08:00:00Z',
    currency: 'USD',
    items: [
      { sku: 'SIM-STICKER-S', name: 'Small sticker (simulated)', quantity: 1, unitPrice: money(10, 'USD') },
      { sku: 'SIM-STICKER-L', name: 'Large sticker (simulated)', quantity: 1, unitPrice: money(20, 'USD') },
    ],
  },
  {
    id: 'ord_1003',
    status: 'shipped',
    createdAt: '2026-11-04T12:30:00Z',
    currency: 'JPY',
    items: [{ sku: 'SIM-MUG', name: 'Mug (simulated)', quantity: 1, unitPrice: money(1250, 'JPY') }],
  },
]

export function findOrder(id: string): Order | undefined {
  return orders.find((order) => order.id === id)
}

export function orderTotal(order: Order): Money {
  return sum(
    order.items.map((item) => multiply(item.unitPrice, item.quantity)),
    order.currency,
  )
}
