import { api } from '../../../lib/api'

const once = { retryOtherBackends: false }

export const emptyLegOperationsApi = {
  notifications(query = {}, signal) {
    return api.get('/operator/empty-leg-notifications', { query: { per_page: 20, ...query }, signal })
  },
  unreadCount(signal) {
    return api.get('/operator/empty-leg-notifications/unread-count', { signal })
  },
  markRead(id) {
    return api.post(`/operator/empty-leg-notifications/${encodeURIComponent(id)}/read`, {}, once)
  },
  proposals(bookingId, page = 1, signal) {
    return api.get(`/operator/empty-leg-bookings/${bookingId}/reschedule-proposals`, { query: { page }, signal })
  },
  createProposal(bookingId, body) {
    return api.post(`/operator/empty-leg-bookings/${bookingId}/reschedule-proposals`, body, once)
  },
  completions(page = 1, signal) {
    return api.get('/operator/empty-leg-completions', { query: { page }, signal })
  },
  complete(legId, completionNote) {
    return api.post(`/operator/empty-legs/${legId}/complete`, { service_performed: true, completion_note: completionNote }, once)
  },
  booking(bookingId, signal) {
    return api.get(`/operator/empty-leg-bookings/${bookingId}`, { signal })
  },
}

export function operationsError(error) {
  const status = Number(error?.status) || 0
  if (status === 401) return 'Tu sesión terminó. Inicia sesión nuevamente.'
  if (status === 403) return 'Tu cuenta no tiene autorización para esta operación.'
  if (status === 404) return 'El recurso no existe o está fuera del alcance de tu proveedor.'
  if (status === 409) return error?.message || 'El estado operativo actual no permite esta acción.'
  if (status === 422) return error?.message || 'Revisa los datos capturados.'
  if (status === 429) return 'Se alcanzó el límite de solicitudes. Espera antes de reintentar.'
  if (!status) return 'No se pudo conectar con el servidor.'
  return 'No pudimos completar esta acción. Actualiza la información e inténtalo nuevamente.'
}
