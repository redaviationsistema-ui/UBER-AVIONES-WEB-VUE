import { api } from '../../../lib/api'

const endpoint = '/admin/empty-legs'
const once = { retryOtherBackends: false }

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
  financialCapabilities(signal) {
    return api.get('/admin/empty-legs/financial-capabilities', { signal })
  },
  emptyLegCancellations(query, signal) {
    return api.get('/admin/empty-leg-cancellations', { query, signal })
  },
  emptyLegCancellation(id, signal) {
    return api.get(`/admin/empty-leg-cancellations/${encodeURIComponent(id)}`, { signal })
  },
  cancellationApplyPolicy(id) {
    return api.post(`/admin/empty-leg-cancellations/${encodeURIComponent(id)}/apply-active-policy`, {}, once)
  },
  cancellationAuthorize(id, authorizationReference) {
    return api.post(`/admin/empty-leg-cancellations/${encodeURIComponent(id)}/authorize`, { authorization_reference: authorizationReference }, once)
  },
  cancellationDecline(id, reason) {
    return api.post(`/admin/empty-leg-cancellations/${encodeURIComponent(id)}/decline`, { reason }, once)
  },
  refundPolicies(signal) {
    return api.get('/admin/empty-leg-refund-policies', { signal })
  },
  createRefundPolicy(body) {
    return api.post('/admin/empty-leg-refund-policies', body, once)
  },
  transitionRefundPolicy(id, action, body = {}) {
    return api.post(`/admin/empty-leg-refund-policies/${encodeURIComponent(id)}/${action}`, body, once)
  },
  requestRefund(paymentId, body, idempotencyKey) {
    return api.post(`/admin/empty-leg-payments/${encodeURIComponent(paymentId)}/refunds`, body, {
      ...once,
      headers: { 'Idempotency-Key': idempotencyKey },
    })
  },
  reconcilePayment(paymentId) {
    return api.post(`/admin/empty-leg-payments/${encodeURIComponent(paymentId)}/reconcile`, {}, once)
  },
  reconcileRefund(refundId) {
    return api.post(`/admin/empty-leg-refunds/${encodeURIComponent(refundId)}/reconcile`, {}, once)
  },
  resolveException(exceptionId, resolutionNote) {
    return api.post(`/admin/empty-leg-financial-exceptions/${encodeURIComponent(exceptionId)}/resolve`, { resolution_note: resolutionNote }, once)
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
