import { api } from '../../../lib/api'

const templatesEndpoint = '/admin/empty-leg-contract-templates'
const contractsEndpoint = '/admin/empty-leg-contracts'
const termsEndpoint = '/admin/empty-leg-terms'
const templateEndpoint = '/admin/empty-leg-contract-templates'
const testBookingEndpoint = '/admin/empty-leg-bookings'

export const emptyLegContractsApi = {
  templates(query = {}, signal) {
    return api.get(templatesEndpoint, { query, signal })
  },
  template(templateId, signal) {
    return api.get(`${templatesEndpoint}/${encodeURIComponent(templateId)}`, { signal })
  },
  previewTemplate(templateId, signal) {
    return api.download(`${templateEndpoint}/${encodeURIComponent(templateId)}/preview`, {
      signal,
      retryOtherBackends: false,
    })
  },
  representativeCandidates(signal) {
    return api.get(`${templateEndpoint}/signatory-candidates`, { signal })
  },
  sendRepresentativeVerification(userId) {
    return api.post(`${templateEndpoint}/signatory-candidates/${encodeURIComponent(userId)}/verification-notification`, {})
  },
  templateEvents(templateId, query = {}, signal) {
    return api.get(`${templatesEndpoint}/${encodeURIComponent(templateId)}/events`, { query, signal })
  },
  summary(signal) {
    return api.get(`${contractsEndpoint}/summary`, { signal })
  },
  automationPolicy(signal) {
    return api.get(`${contractsEndpoint}/automation-policy`, { signal })
  },
  updateAutomationPolicy(payload) {
    return api.put(`${contractsEndpoint}/automation-policy`, payload)
  },
  contracts(query = {}, signal) {
    return api.get(contractsEndpoint, { query, signal })
  },
  testBookings(query = {}, signal) {
    return api.get(`${contractsEndpoint}/test-bookings`, { query, signal })
  },
  contract(contractId, signal) {
    return api.get(`${contractsEndpoint}/${encodeURIComponent(contractId)}`, { signal })
  },
  contractEvents(contractId, query = {}, signal) {
    return api.get(`${contractsEndpoint}/${encodeURIComponent(contractId)}/events`, { query, signal })
  },
  downloadPdf(contractId, signed = false, signal) {
    const suffix = signed ? 'signed-pdf' : 'pdf'
    return api.download(`${contractsEndpoint}/${encodeURIComponent(contractId)}/${suffix}`, {
      signal,
      retryOtherBackends: false,
    })
  },
  representativeSignature(contractId) {
    return api.post(`${contractsEndpoint}/${encodeURIComponent(contractId)}/representative-signature`, {})
  },
  testContractAuthorization(bookingId, signal) {
    return api.get(`${testBookingEndpoint}/${encodeURIComponent(bookingId)}/contract-test-authorization`, { signal })
  },
  authorizeTestContract(bookingId, payload) {
    return api.post(`${testBookingEndpoint}/${encodeURIComponent(bookingId)}/contract-test-authorizations`, payload)
  },
  revokeTestContract(bookingId, authorizationId, reason) {
    return api.post(`${testBookingEndpoint}/${encodeURIComponent(bookingId)}/contract-test-authorizations/${encodeURIComponent(authorizationId)}/revoke`, { reason })
  },
  createDraft(payload) {
    return api.post(templatesEndpoint, payload)
  },
  cloneDraft(templateId, version, confirmAuthority = false) {
    return api.post(`${templatesEndpoint}/${encodeURIComponent(templateId)}/clone`, {
      version,
      confirm_authority: confirmAuthority,
    })
  },
  submit(templateId) {
    return api.post(`${templatesEndpoint}/${encodeURIComponent(templateId)}/submit`, {})
  },
  approve(templateId, approvalReference) {
    return api.post(`${templatesEndpoint}/${encodeURIComponent(templateId)}/approve`, {
      approval_reference: approvalReference,
    })
  },
  reject(templateId, reason) {
    return api.post(`${templatesEndpoint}/${encodeURIComponent(templateId)}/reject`, { reason })
  },
  activate(templateId, scope) {
    return api.post(`${templatesEndpoint}/${encodeURIComponent(templateId)}/activate`, { scope })
  },
  retire(templateId) {
    return api.post(`${templatesEndpoint}/${encodeURIComponent(templateId)}/retire`, {})
  },
  terms() {
    return api.get(termsEndpoint)
  },
  createTermsDraft(payload) {
    return api.post(termsEndpoint, payload)
  },
  submitTerms(id) {
    return api.post(`${termsEndpoint}/${encodeURIComponent(id)}/submit`, {})
  },
  approveTerms(id, approvalReference) {
    return api.post(`${termsEndpoint}/${encodeURIComponent(id)}/approve`, { approval_reference: approvalReference })
  },
  activateTerms(id) {
    return api.post(`${termsEndpoint}/${encodeURIComponent(id)}/activate`, {})
  },
  retireTerms(id) {
    return api.post(`${termsEndpoint}/${encodeURIComponent(id)}/retire`, {})
  },
}

export function emptyLegContractError(error) {
  const status = Number(error?.status) || 0
  if (status === 401) return 'Tu sesión terminó. Inicia sesión nuevamente.'
  if (status === 403) return 'Laravel rechazó esta acción por permisos o separación de responsabilidades.'
  if (status === 404) return 'El registro o documento ya no está disponible o no tienes acceso.'
  if (status === 409) return 'El estado actual del registro no permite esta acción. Actualiza la información e inténtalo de nuevo.'
  if (status === 422) return 'Revisa los datos requeridos por Laravel.'
  if (!status) return 'No se pudo conectar con el servidor. La acción puede no haberse completado.'
  if (status >= 500) return 'El servidor no está disponible por el momento.'
  return 'El servidor no pudo completar la operación contractual.'
}
