import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), download: vi.fn() } }))

import { api } from '../lib/api'
import { emptyLegContractsApi } from '../features/admin/empty-legs/emptyLegContractsApi'

describe('emptyLegContractsApi', () => {
  beforeEach(() => vi.clearAllMocks())

  it('reads paginated templates, details, summary, contracts and paginated events with filters and abort signals', async () => {
    api.get.mockResolvedValue({ success: true })
    const signal = new AbortController().signal
    await emptyLegContractsApi.templates({ status: 'active', version: 'v1', page: 2, per_page: 12 }, signal)
    await emptyLegContractsApi.template(8, signal)
    await emptyLegContractsApi.templateEvents(8, { page: 3, per_page: 20 }, signal)
    await emptyLegContractsApi.summary(signal)
    await emptyLegContractsApi.contracts({ folio: 'EL-1', financial_status: 'paid', page: 2 }, signal)
    await emptyLegContractsApi.testBookings({ per_page: 20 }, signal)
    await emptyLegContractsApi.contract(31, signal)
    await emptyLegContractsApi.contractEvents(31, { page: 4, per_page: 20 }, signal)

    expect(api.get.mock.calls).toEqual([
      ['/admin/empty-leg-contract-templates', { query: { status: 'active', version: 'v1', page: 2, per_page: 12 }, signal }],
      ['/admin/empty-leg-contract-templates/8', { signal }],
      ['/admin/empty-leg-contract-templates/8/events', { query: { page: 3, per_page: 20 }, signal }],
      ['/admin/empty-leg-contracts/summary', { signal }],
      ['/admin/empty-leg-contracts', { query: { folio: 'EL-1', financial_status: 'paid', page: 2 }, signal }],
      ['/admin/empty-leg-contracts/test-bookings', { query: { per_page: 20 }, signal }],
      ['/admin/empty-leg-contracts/31', { signal }],
      ['/admin/empty-leg-contracts/31/events', { query: { page: 4, per_page: 20 }, signal }],
    ])
  })

  it('downloads only authenticated private endpoints with the shared HTTP client and never puts tokens in URLs', async () => {
    api.download.mockResolvedValue({ blob: new Blob(['synthetic pdf']), fileName: 'safe.pdf' })
    await emptyLegContractsApi.downloadPdf(31)
    await emptyLegContractsApi.downloadPdf(31, true)

    expect(api.download.mock.calls).toEqual([
      ['/admin/empty-leg-contracts/31/pdf', { signal: undefined, retryOtherBackends: false }],
      ['/admin/empty-leg-contracts/31/signed-pdf', { signal: undefined, retryOtherBackends: false }],
    ])
  })

  it('reads and updates the audited automation policy through the admin API', async () => {
    api.get.mockResolvedValue({ automation_policy: {} })
    api.put.mockResolvedValue({ automation_policy: {} })
    const signal = new AbortController().signal
    await emptyLegContractsApi.automationPolicy(signal)
    const payload = { test: true, live: false, reason: 'Enable isolated DEMO automation after review.' }
    await emptyLegContractsApi.updateAutomationPolicy(payload)
    expect(api.get).toHaveBeenCalledWith('/admin/empty-leg-contracts/automation-policy', { signal })
    expect(api.put).toHaveBeenCalledWith('/admin/empty-leg-contracts/automation-policy', payload)
  })

  it('uses only implemented administrative template endpoints and payloads', async () => {
    api.post.mockResolvedValue({ template: { id: 8, version: 'v2', status: 'draft' } })
    const payload = {
      version: 'v2',
      company_snapshot: {
        legal_name: 'Synthetic Legal Name',
        identification: 'TEST-1',
        contact: 'legal@example.test',
      },
      legal_sections: [{ title: 'Terms', body: 'Reviewed legal content for this test fixture.' }],
    }
    await emptyLegContractsApi.createDraft(payload)
    await emptyLegContractsApi.cloneDraft(8, '1.0.2')
    await emptyLegContractsApi.testContractAuthorization(21)
    await emptyLegContractsApi.authorizeTestContract(21, { reason: 'Isolated TEST contract verification.', expires_at: '2027-01-01T00:00:00Z' })
    await emptyLegContractsApi.revokeTestContract(21, 9, 'End isolated contract test.')
    await emptyLegContractsApi.submit(8)
    await emptyLegContractsApi.approve(8, 'review-reference-2026')
    await emptyLegContractsApi.reject(8, 'The legal identity section needs correction.')
    await emptyLegContractsApi.activate(8, 'test')
    await emptyLegContractsApi.retire(8)
    await emptyLegContractsApi.representativeSignature(31)

    expect(api.post.mock.calls).toEqual([
      ['/admin/empty-leg-contract-templates', payload],
      ['/admin/empty-leg-contract-templates/8/clone', { version: '1.0.2', confirm_authority: false }],
      ['/admin/empty-leg-bookings/21/contract-test-authorizations', { reason: 'Isolated TEST contract verification.', expires_at: '2027-01-01T00:00:00Z' }],
      ['/admin/empty-leg-bookings/21/contract-test-authorizations/9/revoke', { reason: 'End isolated contract test.' }],
      ['/admin/empty-leg-contract-templates/8/submit', {}],
      [
        '/admin/empty-leg-contract-templates/8/approve',
        { approval_reference: 'review-reference-2026' },
      ],
      ['/admin/empty-leg-contract-templates/8/reject', { reason: 'The legal identity section needs correction.' }],
      ['/admin/empty-leg-contract-templates/8/activate', { scope: 'test' }],
      ['/admin/empty-leg-contract-templates/8/retire', {}],
      ['/admin/empty-leg-contracts/31/representative-signature', {}],
    ])
  })
})
