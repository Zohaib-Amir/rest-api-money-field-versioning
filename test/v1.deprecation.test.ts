import { describe, expect, it } from 'vitest'
import { buildApp } from '../src/app.js'

describe('v1 deprecation headers', () => {
  const app = buildApp()

  // A found order, a missing order, and a route that does not exist.
  for (const url of ['/v1/orders/ord_1001', '/v1/orders/ord_missing', '/v1/no-such-route']) {
    it(`GET ${url} carries Deprecation and Sunset`, async () => {
      const res = await app.inject({ method: 'GET', url })
      const deprecation = String(res.headers.deprecation)
      const sunset = String(res.headers.sunset)

      // RFC 9745: "@" followed by Unix seconds. RFC 8594: an HTTP-date.
      expect(deprecation).toMatch(/^@\d+$/)
      expect(sunset).toMatch(/^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/)
      expect(Date.parse(sunset)).toBeGreaterThan(Number(deprecation.slice(1)) * 1000)
    })
  }

  it('points v1 clients at the v2 resource', async () => {
    const res = await app.inject({ method: 'GET', url: '/v1/orders/ord_1001' })
    expect(res.headers.link).toBe('</v2/orders/ord_1001>; rel="successor-version"')
  })
})
