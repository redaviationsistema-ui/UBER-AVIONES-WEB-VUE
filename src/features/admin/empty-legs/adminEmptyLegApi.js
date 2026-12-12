import { api } from '../../../lib/api'

const endpoint = '/admin/empty-legs'

export const adminEmptyLegApi = {
  financialSummary(signal) {
    return api.get('/admin/empty-legs/financial-summary', { signal })
  },
  financialPayments(query, signal) {
    return api.get('/admin/empty-leg-payments', { query, signal })
  },
  financialPayment(id, signal) {
    return api.get(`/admin/empty-leg-payments/${id}`, { signal })
  },
  financialRefunds(query, signal) {
    return api.get('/admin/empty-leg-refunds', { query, signal })
  },
  financialRefund(id, signal) {
    return api.get(`/admin/empty-leg-refunds/${id}`, { signal })
  },
  financialExceptions(query, signal) {
    return api.get('/admin/empty-leg-financial-exceptions', { query, signal })
  },
  financialException(id, signal) {
    return api.get(`/admin/empty-leg-financial-exceptions/${id}`, { signal })
  },
  charterPaymentExceptions(query, signal) {
    return api.get('/admin/charter-payment-exceptions', { query, signal })
  },
  bookings(query, signal) {
    return api.get('/admin/empty-leg-bookings', { query, signal })
  },
  booking(id, signal) {
    return api.get(`/admin/empty-leg-bookings/${id}`, { signal })
  },
  async list(page, signal) {
    return (await api.get(endpoint, { query: { page }, signal })).empty_legs
  },
  async detail(id, signal) {
    return (await api.get(`${endpoint}/${id}`, { signal })).empty_leg
  },
}

export function adminEmptyLegError(error) {
  switch (Number(error?.status) || 0) {
    case 401:
      return 'Tu sesión terminó. Inicia sesión nuevamente.'
    case 403:
      return 'Tu cuenta no tiene acceso administrativo a Empty Legs.'
    case 404:
      return 'No se encontró la publicación solicitada.'
    case 422:
      return 'El servidor rechazó los parámetros de consulta.'
    case 0:
      return 'No se pudo conectar con el servidor. Verifica tu conexión.'
    default:
      return 'El servidor no pudo completar la consulta.'
  }
}
