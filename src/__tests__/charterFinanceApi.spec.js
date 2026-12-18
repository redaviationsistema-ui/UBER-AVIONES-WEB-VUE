import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), post: vi.fn(), postForm: vi.fn(), download: vi.fn() } }))
import { api } from '../lib/api'
import { downloadCharterContractPdf, downloadCharterRefundEvidence, getCharterFinanceCapabilities, getCharterFinanceIndicators, listCharterFinance, listCharterFinanceTransactions, listCharterFinanceAudit, listCharterRefunds, requestCharterRefund, requestManualCharterRefund, resolveCharterFinanceException } from '../features/admin/charterFinanceApi'

describe('charterFinanceApi', () => {
  beforeEach(() => vi.clearAllMocks())

  it('loads server-paginated reservations and propagates filters', async () => {
    const page = { reservations: { data: [], current_page: 2 } }
    api.get.mockResolvedValue(page)
    await expect(listCharterFinance({ currency: 'MXN', page: 2 })).resolves.toBe(page)
    expect(api.get).toHaveBeenCalledWith('/admin/charter-finance/reservations', { query: { currency: 'MXN', page: 2 } })
  })

  it('loads global indicators and independent server-paginated movements with the full filter set', async () => {
    const query = { client_id: 5, reservation_id: 9, reference: 'pi_123', currency: 'MXN', method: 'bank_transfer',
      provider: 'manual', financial_status: 'requires_review', contract_status: 'signed_pdf_pending',
      operational_status: 'cancelled', reconciliation_status: 'open', from: '2026-01-01', to: '2026-01-31', page: 2 }
    const indicators = { currency_totals: { MXN: { collected_minor: 500 } } }
    api.get.mockResolvedValueOnce(indicators)
    await expect(getCharterFinanceIndicators(query)).resolves.toBe(indicators)
    expect(api.get).toHaveBeenLastCalledWith('/admin/charter-finance/indicators', { query })
    const transactions = { transactions: { data: [], total: 0 } }
    api.get.mockResolvedValueOnce(transactions)
    await expect(listCharterFinanceTransactions(query)).resolves.toBe(transactions)
    expect(api.get).toHaveBeenLastCalledWith('/admin/charter-finance/transactions', { query })
  })

  it('uses the Laravel capability payload and scoped financial read APIs', async () => {
    api.get.mockResolvedValue({ charter_finance: { can_request_refund: false } })
    await expect(getCharterFinanceCapabilities()).resolves.toEqual({ can_request_refund: false })
    api.get.mockResolvedValue({ refunds: { data: [] } })
    await listCharterRefunds({ per_page: 25 })
    expect(api.get).toHaveBeenLastCalledWith('/admin/charter-finance/refunds', { query: { per_page: 25 } })
    api.get.mockResolvedValue({ audit: { data: [] } })
    await listCharterFinanceAudit({ reservation_id: 9 })
    expect(api.get).toHaveBeenLastCalledWith('/admin/charter-finance/audit', { query: { reservation_id: 9 } })
  })

  it('sends refunds with an explicit idempotency key and reconciles only by exception id', async () => {
    api.post.mockResolvedValue({ success: true })
    await requestCharterRefund(13, { amount_minor: 2500, reason: 'Approved request' }, 'stable-refund-key')
    expect(api.post).toHaveBeenCalledWith('/admin/charter-finance/payments/13/refunds', { amount_minor: 2500, reason: 'Approved request' }, { headers: { 'Idempotency-Key': 'stable-refund-key' } })
    await resolveCharterFinanceException(8, 'Evidence is verified by Stripe')
    expect(api.post).toHaveBeenLastCalledWith('/admin/charter-finance/exceptions/8/resolve', { reason: 'Evidence is verified by Stripe' }, {})
  })

  it('downloads an authorized reservation contract from Laravel', async () => {
    const result = { blob: new Blob(['contract']) }
    api.download.mockResolvedValue(result)
    await expect(downloadCharterContractPdf(42)).resolves.toBe(result)
    expect(api.download).toHaveBeenCalledWith('/admin/charter-finance/reservations/42/contract-pdf', {})
  })

  it('submits an evidence-backed manual refund as multipart with an idempotency key', async () => {
    const form = new FormData(); form.append('amount_minor', '12500'); form.append('evidence', new Blob(['receipt']), 'refund.pdf')
    api.postForm.mockResolvedValue({ refund: { provider: 'manual' } })
    await requestManualCharterRefund(12, form, 'manual-refund-key')
    expect(api.postForm).toHaveBeenCalledWith('/admin/charter-finance/payments/12/manual-refunds', form, { headers: { 'Idempotency-Key': 'manual-refund-key' } })
    const result = { blob: new Blob(['evidence']) }
    api.download.mockResolvedValue(result)
    await expect(downloadCharterRefundEvidence(4)).resolves.toBe(result)
    expect(api.download).toHaveBeenCalledWith('/admin/charter-finance/refunds/4/evidence', {})
  })
})
