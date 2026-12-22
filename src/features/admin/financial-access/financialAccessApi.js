import { api } from '../../../lib/api'

export const financialAccessApi = {
  catalog: () => api.get('/admin/financial-permissions'),
  administrators: (page = 1) => api.get('/admin/financial-permissions/admins', { query: { page } }),
  financialEnvironment: () => api.get('/admin/financial-environment'),
  clients: (page = 1) => api.get('/admin/clientes', { query: { page } }),
  providersDirectory: (page = 1) => api.get('/admin/providers', { query: { page } }),
  forUser: (id) => api.get(`/admin/users/${encodeURIComponent(id)}/financial-permissions`),
  audit: (id) => api.get(`/admin/users/${encodeURIComponent(id)}/financial-permissions/audit`),
  testAudit: (query = {}) => api.get('/admin/empty-legs/test-access/audit', { query }),
  capabilities: () => api.get('/admin/empty-legs/financial-capabilities'),
  assign: (id, permission_code, reason) => api.post(
    `/admin/users/${encodeURIComponent(id)}/financial-permissions`,
    { permission_code, reason },
  ),
  revoke: (id, code, reason) => api.post(
    `/admin/users/${encodeURIComponent(id)}/financial-permissions/${encodeURIComponent(code)}/revoke`,
    { reason },
  ),
  testAccounts: (query = {}) => api.get('/admin/empty-legs/test-access/accounts', { query }),
  account: (id) => api.get(`/admin/empty-legs/test-access/accounts/${encodeURIComponent(id)}`),
  authorizeAccount: (user_id, reason) => api.post('/admin/empty-legs/test-access/accounts', { user_id, reason }),
  revokeAccount: (id, reason) => api.post(
    `/admin/empty-legs/test-access/accounts/${encodeURIComponent(id)}/revoke`, { reason },
  ),
  testProviders: (query = {}) => api.get('/admin/empty-legs/test-access/providers', { query }),
  authorizeProvider: (provider_id, reason) => api.post('/admin/empty-legs/test-access/providers', { provider_id, reason }),
  revokeProvider: (id, reason) => api.post(
    `/admin/empty-legs/test-access/providers/${encodeURIComponent(id)}/revoke`, { reason },
  ),
}

export function financialAccessError(error) {
  const status = Number(error?.status) || 0
  const messages = {
    401: 'Tu sesión terminó. Inicia sesión nuevamente.',
    403: 'Laravel rechazó esta operación por falta de permisos.',
    404: 'El usuario, permiso o autorización ya no existe.',
    409: 'El estado cambió o la operación está deshabilitada. Actualiza la información.',
    422: error?.message || 'Revisa los datos y el motivo ingresados.',
    429: 'Se alcanzó el límite de solicitudes. Espera un momento.',
    500: 'Laravel no pudo completar la solicitud.',
    503: 'El módulo de configuración financiera todavía no está disponible.',
  }
  return messages[status] || (status
    ? `Error del servidor (${status}): ${error.message}`
    : 'No fue posible conectar con Laravel.')
}
