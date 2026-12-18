import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// `vitest --mode break` (npm run demo:break) replaces the real v1 adapter with
// one that renames `total`, to show the frozen v1 contract test catching it.
const brokenAdapter = fileURLToPath(new URL('./demo/broken-v1-adapter.ts', import.meta.url))

export default defineConfig(({ mode }) => ({
  resolve: {
    alias: mode === 'break' ? [{ find: /^\.\/v1-adapter\.js$/, replacement: brokenAdapter }] : [],
  },
}))
