import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), postForm: vi.fn(), download: vi.fn() } }))
import { api } from '../lib/api'
import { downloadCharterManualPaymentEvidence, getCharterFinancialSummary, getCharterManualPaymentAuthorization, getCharterManualPaymentCapabilities, getCharterManualPayments, registerCharterManualPayment } from '../features/admin/charterManualPaymentsApi'

describe('charterManualPaymentsApi', () => {
  beforeEach(() => vi.clearAllMocks())

  it('uses backend capability booleans without role-based permission guesses', async () => {
    api.get.mockResolvedValue({ charter_manual_payments: { can_confirm: true, can_view_evidence: true } })
    await expect(getCharterManualPaymentCapabilities()).resolves.toEqual({ can_confirm: true, can_view_evidence: true })
    expect(api.get).toHaveBeenCalledWith('/admin/charter-financial-capabilities', {})
  })

  it('submits multipart data with the supplied stable idempotency key', async () => {
    const form = new FormData(); form.append('amount_received', '125.50')
    api.postForm.mockResolvedValue({ outcome: 'confirmed', financially_covered: true })
    await registerCharterManualPayment(42, form, 'same-operation-key')
    expect(api.postForm).toHaveBeenCalledWith('/admin/reservations/42/manual-payments', form, { headers: { 'Idempotency-Key': 'same-operation-key' } })
  })

  it('loads filtered receipts and downloads evidence through authenticated API client', async () => {
    api.get.mockResolvedValue({ receipts: [{ id: 7 }] })
    await expect(getCharterManualPayments({ reservation_id: 42 })).resolves.toEqual([{ id: 7 }])
    const result = { blob: new Blob(['private']) }
    api.download.mockResolvedValue(result)
    await expect(downloadCharterManualPaymentEvidence(7)).resolves.toBe(result)
    expect(api.download).toHaveBeenCalledWith('/admin/manual-charter-payments/7/evidence', {})
  })

  it('reads fresh backend authorization for a reservation after an uncertain or review outcome', async () => {
    api.get.mockResolvedValue({ authorization: { authorized: false, blocking_reasons: ['FINANCIAL_REVIEW_REQUIRED'] } })
    await expect(getCharterManualPaymentAuthorization(42)).resolves.toMatchObject({ authorized: false, blocking_reasons: ['FINANCIAL_REVIEW_REQUIRED'] })
    expect(api.get).toHaveBeenCalledWith('/admin/reservations/42/manual-payment-authorization', {})
  })

  it('loads Laravel authoritative financial summary without locally rebuilding totals', async () => {
    api.get.mockResolvedValue({ financial_summary: { obligation: { amount: '125.50' }, totals: { confirmed_collected: null } } })
    await expect(getCharterFinancialSummary(42)).resolves.toEqual({ obligation: { amount: '125.50' }, totals: { confirmed_collected: null } })
    expect(api.get).toHaveBeenCalledWith('/admin/reservations/42/financial-summary', {})
  })
})
