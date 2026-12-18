import { api } from '../../../lib/api'

const once = { retryOtherBackends: false }

export const adminEmptyLegOperationsApi = {
  notifications(query = {}, signal) {
    return api.get('/admin/empty-leg-notifications', { query: { per_page: 20, ...query }, signal })
  },
  unreadCount(signal) {
    return api.get('/admin/empty-leg-notifications/unread-count', { signal })
  },
  markRead(id) {
    return api.post(`/admin/empty-leg-notifications/${encodeURIComponent(id)}/read`, {}, once)
  },
  proposals(query = {}, signal) {
    return api.get('/admin/empty-leg-reschedule-proposals', { query: { per_page: 25, ...query }, signal })
  },
  completions(page = 1, signal) {
    return api.get('/admin/empty-leg-completions', { query: { page, per_page: 25 }, signal })
  },
  complete(legId, completionNote) {
    return api.post(`/admin/empty-legs/${legId}/complete`, { service_performed: true, completion_note: completionNote }, once)
  },
  booking(bookingId, signal) {
    return api.get(`/admin/empty-leg-bookings/${bookingId}`, { signal })
  },
  capabilities(signal) {
    return api.get('/admin/empty-legs/financial-capabilities', { signal })
  },
}

export function adminOperationsError(error) {
  const status = Number(error?.status) || 0
  if (status === 401) return 'Tu sesión terminó. Inicia sesión nuevamente.'
  if (status === 403) return 'Tu cuenta no tiene autorización para esta operación.'
  if (status === 404) return 'El recurso no existe o está fuera del alcance administrativo.'
  if (status === 409) return error?.message || 'El estado actual no permite esta acción.'
  if (status === 422) return error?.message || 'Revisa los datos y filtros capturados.'
  if (status === 429) return 'Se alcanzó el límite de solicitudes. Espera antes de reintentar.'
  if (!status) return 'No se pudo conectar con el servidor.'
  return 'No pudimos completar esta acción. Inténtalo nuevamente.'
}
