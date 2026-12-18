import { api } from '../../lib/api'

export async function listCharterFinance(query = {}, options = {}) {
  return api.get('/admin/charter-finance/reservations', { ...options, query })
}
export async function getCharterFinanceIndicators(query = {}, options = {}) {
  return api.get('/admin/charter-finance/indicators', { ...options, query })
}
export async function listCharterFinanceTransactions(query = {}, options = {}) {
  return api.get('/admin/charter-finance/transactions', { ...options, query })
}
export async function getCharterFinanceReservation(id, options = {}) {
  return api.get(`/admin/charter-finance/reservations/${encodeURIComponent(id)}`, options)
}
export async function listCharterRefunds(query = {}, options = {}) {
  return api.get('/admin/charter-finance/refunds', { ...options, query })
}
export async function requestCharterRefund(paymentId, payload, idempotencyKey, options = {}) {
  return api.post(`/admin/charter-finance/payments/${encodeURIComponent(paymentId)}/refunds`, payload, {
    ...options, headers: { ...options.headers, 'Idempotency-Key': idempotencyKey },
  })
}
export async function requestManualCharterRefund(paymentId, formData, idempotencyKey, options = {}) {
  return api.postForm(`/admin/charter-finance/payments/${encodeURIComponent(paymentId)}/manual-refunds`, formData, {
    ...options, headers: { ...options.headers, 'Idempotency-Key': idempotencyKey },
  })
}
export async function downloadCharterRefundEvidence(refundId, options = {}) {
  return api.download(`/admin/charter-finance/refunds/${encodeURIComponent(refundId)}/evidence`, options)
}
export async function downloadCharterContractPdf(reservationId, options = {}) {
  return api.download(`/admin/charter-finance/reservations/${encodeURIComponent(reservationId)}/contract-pdf`, options)
}
export async function getCharterFinanceCapabilities(options = {}) {
  const payload = await api.get('/admin/charter-financial-capabilities', options)
  return payload?.charter_finance || {}
}
export async function resolveCharterFinanceException(id, reason, options = {}) {
  return api.post(`/admin/charter-finance/exceptions/${encodeURIComponent(id)}/resolve`, { reason }, options)
}
export async function listCharterFinanceAudit(query = {}, options = {}) {
  return api.get('/admin/charter-finance/audit', { ...options, query })
}
