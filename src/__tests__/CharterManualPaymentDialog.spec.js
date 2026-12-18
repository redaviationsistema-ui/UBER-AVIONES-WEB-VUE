/* @vitest-environment jsdom */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

const { authorizationMock, downloadMock, listMock, registerMock, summaryMock } = vi.hoisted(() => ({ authorizationMock: vi.fn(), downloadMock: vi.fn(), listMock: vi.fn(), registerMock: vi.fn(), summaryMock: vi.fn() }))
vi.mock('../features/admin/charterManualPaymentsApi', () => ({
  downloadCharterManualPaymentEvidence: downloadMock,
  getCharterFinancialSummary: summaryMock,
  getCharterManualPaymentAuthorization: authorizationMock,
  getCharterManualPayments: listMock,
  registerCharterManualPayment: registerMock,
}))
import CharterManualPaymentDialog from '../features/admin/CharterManualPaymentDialog.vue'

const reservation = { id: 42, reservationId: 42, clientName: 'Cliente', workflowStatus: 'pending', paymentStatus: 'pending', contractStatus: 'signed', raw: { total_amount: '125.50', currency: 'USD' } }
const mountDialog = () => mount(CharterManualPaymentDialog, { props: { reservation, canConfirm: true } })
const fillForm = async (wrapper) => {
  await wrapper.find('input[inputmode="decimal"]').setValue('125.50')
  await wrapper.find('input[maxlength="3"]').setValue('USD')
}

describe('CharterManualPaymentDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    listMock.mockResolvedValue([])
    authorizationMock.mockResolvedValue({ authorized: true, blocking_reasons: [] })
    summaryMock.mockResolvedValue({ obligation: { available: true, amount: '125.50', currency: 'USD' }, totals: { confirmed_collected: '0.00', contractual_balance_due: '125.50' }, contractual_status: 'signed', financial_status: 'pending', operational_status: 'reserved' })
  })

  it('shows authoritative Laravel amounts and independent statuses, not the reservation raw amount', async () => {
    const wrapper = mountDialog(); await flushPromises()
    expect(summaryMock).toHaveBeenCalledWith(42)
    expect(wrapper.text()).toContain('125.50 USD')
    expect(wrapper.text()).toContain('signed')
    expect(wrapper.text()).toContain('pending')
    expect(wrapper.text()).toContain('reserved')
  })

  it('shows No disponible when Laravel cannot determine the contract amount', async () => {
    summaryMock.mockResolvedValueOnce({ obligation: { amount: null, currency: null }, totals: { confirmed_collected: null, contractual_balance_due: null } })
    const wrapper = mountDialog(); await flushPromises()
    expect(wrapper.text()).toContain('No disponible')
    expect(wrapper.text()).toContain('no se habilitará otro registro')
    expect(wrapper.find('form').exists()).toBe(false)
  })

  it('renders no confirmation action when Laravel capability is false', async () => {
    const wrapper = mount(CharterManualPaymentDialog, { props: { reservation, canConfirm: false } })
    await flushPromises()
    expect(wrapper.text()).toContain('no tiene permiso')
    expect(wrapper.find('form').exists()).toBe(false)
    expect(registerMock).not.toHaveBeenCalled()
  })

  it('does not show the registration form when Laravel denies payment authorization', async () => {
    authorizationMock.mockResolvedValueOnce({ authorized: false, blocking_reasons: ['PAYMENT_OPERATION_ACTIVE_OR_UNCERTAIN'] })
    const wrapper = mountDialog(); await flushPromises()
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.text()).toContain('PAYMENT_OPERATION_ACTIVE_OR_UNCERTAIN')
    expect(registerMock).not.toHaveBeenCalled()
  })

  it('registers successful confirmation as multipart with one idempotency key and refresh event', async () => {
    registerMock.mockResolvedValue({ outcome: 'confirmed', financially_covered: true })
    const wrapper = mountDialog(); await flushPromises(); await fillForm(wrapper)
    await wrapper.find('form').trigger('submit'); await flushPromises()
    const [reservationId, data, key] = registerMock.mock.calls[0]
    expect(reservationId).toBe(42)
    expect(data).toBeInstanceOf(FormData)
    expect(data.get('amount_received')).toBe('125.50')
    expect(key).toBeTruthy()
    expect(wrapper.emitted('updated')).toHaveLength(1)
  })

  it('keeps a 202 payment in review and prevents a second operation', async () => {
    registerMock.mockResolvedValue({ outcome: 'review_required', financially_covered: false })
    const wrapper = mountDialog(); await flushPromises(); await fillForm(wrapper)
    await wrapper.find('form').trigger('submit'); await flushPromises()
    expect(wrapper.text()).toContain('requiere revisión financiera')
    expect(wrapper.find('form').exists()).toBe(false)
    expect(wrapper.emitted('updated')).toBeUndefined()
  })

  it('maps forbidden, conflict and validation errors to actionable messages', async () => {
    const cases = [
      [{ status: 403, message: 'Forbidden' }, 'no tiene permiso financiero'],
      [{ status: 409, message: 'Conflict', payload: { code: 'uncertain', blocking_reasons: ['active_intent'] } }, 'active_intent'],
      [{ status: 422, message: 'Invalid', payload: { errors: { amount_received: ['Required'] } } }, 'Invalid'],
    ]
    for (const [error, message] of cases) {
      registerMock.mockRejectedValueOnce(error)
      const wrapper = mountDialog(); await flushPromises(); await fillForm(wrapper)
      await wrapper.find('form').trigger('submit'); await flushPromises()
      expect(wrapper.text().toLowerCase()).toContain(message.toLowerCase())
      wrapper.unmount()
    }
  })

  it('retains the same key and multipart payload on an uncertain retry', async () => {
    registerMock.mockRejectedValueOnce(new Error('timeout')).mockResolvedValueOnce({ outcome: 'confirmed', financially_covered: true })
    const wrapper = mountDialog(); await flushPromises(); await fillForm(wrapper)
    await wrapper.find('form').trigger('submit'); await flushPromises()
    const firstCall = registerMock.mock.calls[0]
    await wrapper.find('form').trigger('submit'); await flushPromises()
    expect(registerMock.mock.calls[1][2]).toBe(firstCall[2])
    expect(registerMock.mock.calls[1][1].get('amount_received')).toBe(firstCall[1].get('amount_received'))
  })

  it('prevents concurrent submissions while a request is still pending', async () => {
    let resolveRequest
    registerMock.mockReturnValueOnce(new Promise((resolve) => { resolveRequest = resolve }))
    const wrapper = mountDialog(); await flushPromises(); await fillForm(wrapper)
    await wrapper.find('form').trigger('submit')
    await wrapper.find('form').trigger('submit')
    expect(registerMock).toHaveBeenCalledTimes(1)
    resolveRequest({ outcome: 'confirmed', financially_covered: true })
    await flushPromises()
  })

  it('rejects evidence above the server 10 MiB maximum', async () => {
    const wrapper = mountDialog(); await flushPromises()
    const file = new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'large.pdf', { type: 'application/pdf' })
    Object.defineProperty(wrapper.find('input[type="file"]').element, 'files', { value: [file] })
    await wrapper.find('input[type="file"]').trigger('change')
    expect(wrapper.text()).toContain('hasta 10 MiB')
  })

  it('downloads receipt evidence through the protected API service', async () => {
    const urlMock = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:private')
    const click = vi.fn()
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(click)
    downloadMock.mockResolvedValue({ blob: new Blob(['private']) })
    listMock.mockResolvedValue([{ id: 7, evidence_url: '/private-path', status: 'confirmed', amount_minor: 12550, currency: 'USD' }])
    const wrapper = mountDialog(); await flushPromises()
    await wrapper.find('button.link').trigger('click'); await flushPromises()
    expect(downloadMock).toHaveBeenCalledWith(7)
    expect(click).toHaveBeenCalledOnce()
    urlMock.mockRestore()
  })
})
