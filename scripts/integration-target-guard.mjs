const loopbackHosts = new Set(['localhost', '127.0.0.1', '::1', '[::1]'])

export function assertSafeIntegrationTargets({ enabled, apiBaseUrl, backendOrigin = '' }) {
  if (!enabled) return
  const validate = (value, label) => {
    if (!String(value || '').trim()) throw new Error(`${label} must be explicitly configured for integration mode.`)
    let parsed
    try { parsed = new URL(value) } catch { throw new Error(`${label} must be an absolute HTTP(S) URL.`) }
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
      throw new Error(`${label} must be a credential-free HTTP(S) URL.`)
    }
    if (!loopbackHosts.has(parsed.hostname.toLowerCase())) {
      throw new Error(`${label} must target an explicit loopback host during integration tests.`)
    }
  }
  validate(apiBaseUrl, 'VITE_API_URL')
  if (backendOrigin) validate(backendOrigin, 'VITE_BACKEND_ORIGIN')
}
