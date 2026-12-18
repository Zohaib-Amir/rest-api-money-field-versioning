// Contract for GET /v1/orders/:id, written when v1 shipped.
// This file is frozen. Later versions of the API must pass it unchanged;
// if a change makes it fail, that change breaks existing v1 clients.
import Ajv, { type SchemaObject } from 'ajv'
import { describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'

const v1Order: SchemaObject = {
  type: 'object',
  required: ['id', 'status', 'createdAt', 'items', 'total'],
  properties: {
    id: { type: 'string' },
    status: { type: 'string', enum: ['pending', 'paid', 'shipped'] },
    createdAt: { type: 'string' },
    items: {
      type: 'array',
      items: {
        type: 'object',
        required: ['sku', 'name', 'quantity', 'price'],
        properties: {
          sku: { type: 'string' },
          name: { type: 'string' },
          quantity: { type: 'integer', minimum: 1 },
          price: { type: 'number' },
        },
      },
    },
    total: { type: 'number' },
  },
}

const v1NotFound: SchemaObject = {
  type: 'object',
  required: ['error'],
  properties: { error: { type: 'string' } },
}

const ajv = new Ajv({ allErrors: true })

// One readable line per violation, e.g. "(root) must have required property 'total'".
function violations(schema: SchemaObject, body: unknown): string[] {
  const validate = ajv.compile(schema)
  validate(body)
  return (validate.errors ?? []).map((e) => `${e.instancePath || '(root)'} ${e.message}`)
}

describe('v1 contract: GET /v1/orders/:id', () => {
  const app = buildApp()

  for (const id of ['ord_1001', 'ord_1002']) {
    it(`${id} matches the v1 order schema`, async () => {
      const res = await app.inject({ method: 'GET', url: `/v1/orders/${id}` })
      expect(res.statusCode).toBe(200)
      expect(violations(v1Order, res.json())).toEqual([])
    })
  }

  it('an unknown order returns the v1 404 body', async () => {
    const res = await app.inject({ method: 'GET', url: '/v1/orders/ord_missing' })
    expect(res.statusCode).toBe(404)
    expect(violations(v1NotFound, res.json())).toEqual([])
  })
})
