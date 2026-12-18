// Prints v1 and v2 responses for the same simulated orders, in-process (no port).
import { buildApp } from '../src/app.js'

const app = buildApp()
for (const url of ['/v1/orders/ord_1002', '/v2/orders/ord_1002', '/v1/orders/ord_1003', '/v2/orders/ord_1003']) {
  const res = await app.inject({ method: 'GET', url })
  console.log(`GET ${url} -> ${res.statusCode}`)
  for (const name of ['deprecation', 'sunset', 'link']) {
    if (res.headers[name]) console.log(`  ${name}: ${res.headers[name]}`)
  }
  const body = res.json()
  console.log(body.total === undefined ? `  body: ${res.body}\n` : `  total: ${JSON.stringify(body.total)}\n`)
}
