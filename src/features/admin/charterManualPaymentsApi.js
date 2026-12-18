import { api } from '../../lib/api'

export async function getCharterManualPaymentCapabilities(options = {}) {
  const payload = await api.get('/admin/charter-financial-capabilities', options)
  return payload?.charter_manual_payments || { can_confirm: false, can_view_evidence: false }
}

export async function registerCharterManualPayment(reservationId, formData, idempotencyKey, options = {}) {
  if (!(formData instanceof FormData)) throw new TypeError('El comprobante y los datos deben enviarse como multipart/form-data.')
  return api.postForm(`/admin/reservations/${encodeURIComponent(reservationId)}/manual-payments`, formData, {
    ...options,
    headers: { ...options.headers, 'Idempotency-Key': idempotencyKey },
  })
}

export async function getCharterManualPayments(query = {}, options = {}) {
  const payload = await api.get('/admin/manual-charter-payments', { ...options, query })
  return payload?.receipts || []
}

export async function getCharterManualPaymentAuthorization(reservationId, options = {}) {
  const payload = await api.get(`/admin/reservations/${encodeURIComponent(reservationId)}/manual-payment-authorization`, options)
  return payload?.authorization || { authorized: false, blocking_reasons: ['authorization_unavailable'] }
}

export async function getCharterFinancialSummary(reservationId, options = {}) {
  const payload = await api.get(`/admin/reservations/${encodeURIComponent(reservationId)}/financial-summary`, options)
  return payload?.financial_summary || null
}

export async function downloadCharterManualPaymentEvidence(receiptId, options = {}) {
  return api.download(`/admin/manual-charter-payments/${encodeURIComponent(receiptId)}/evidence`, options)
}
