import test from 'node:test'
import assert from 'node:assert/strict'
import { assertSafeIntegrationTargets } from './integration-target-guard.mjs'

test('allows explicitly configured loopback integration targets', () => {
  assert.doesNotThrow(() => assertSafeIntegrationTargets({
    enabled: true,
    apiBaseUrl: 'http://127.0.0.1:8000/api/v1',
    backendOrigin: 'http://localhost:8000',
  }))
})

test('rejects missing, production, and credential-bearing targets', () => {
  for (const apiBaseUrl of ['', 'https://uber-aviones.onrender.com/api/v1', 'https://user:pass@localhost/api/v1']) {
    assert.throws(() => assertSafeIntegrationTargets({ enabled: true, apiBaseUrl }))
  }
})
