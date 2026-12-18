/* @vitest-environment jsdom */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ContractResultView from '../views/ContractResultView.vue'

const { pushMock, replaceMock, getContractStatusMock, clearPendingContractContextMock, readPendingContractContextMock, getApiMock } = vi.hoisted(() => ({
  pushMock: vi.fn(), replaceMock: vi.fn(), getContractStatusMock: vi.fn(), clearPendingContractContextMock: vi.fn(), readPendingContractContextMock: vi.fn(), getApiMock: vi.fn(),
}))
vi.mock('vue-router', () => ({
  useRoute: () => ({ query: { reservation_id: 'reservation-9', contract_id: 'contract-55', event: 'signing_complete' } }),
  useRouter: () => ({ push: pushMock, replace: replaceMock }),
}))
vi.mock('../lib/api', () => ({ api: { get: getApiMock } }))
vi.mock('../services/contractApi', () => ({
  contractApi: { getContractStatus: getContractStatusMock },
  clearPendingContractContext: clearPendingContractContextMock,
  readPendingContractContext: readPendingContractContextMock,
}))

describe('ContractResultView authoritative verification', () => {
  beforeEach(() => {
    vi.useFakeTimers(); vi.clearAllMocks()
    readPendingContractContextMock.mockReturnValue({ reservationId: 'reservation-9', contractId: 'contract-55' })
    getApiMock.mockResolvedValue({ authorized: false, blocking_reasons: ['contract_not_completed'] })
  })

  it('does not treat the DocuSign return event as a completed contract', async () => {
    getContractStatusMock.mockResolvedValue({ contract: { id: 'contract-55', docusign_status: 'sent' } })
    const wrapper = mount(ContractResultView)
    await flushPromises()
    expect(wrapper.text()).toContain('El retorno de DocuSign es solo un aviso')
    expect(wrapper.text()).not.toContain('Firma verificada por Laravel.')
    expect(clearPendingContractContextMock).not.toHaveBeenCalled()
    expect(pushMock).not.toHaveBeenCalled()
    wrapper.unmount()
  })

  it('marks signature verified only from persisted backend state and distinguishes pending PDF and blocked payment', async () => {
    getContractStatusMock.mockResolvedValue({ contract: { id: 'contract-55', docusign_status: 'completed', completed_at: '2026-12-17T10:00:00Z', signed_pdf_status: 'pending_retrieval' } })
    const wrapper = mount(ContractResultView)
    await flushPromises()
    expect(wrapper.text()).toContain('Firma verificada por Laravel.')
    expect(wrapper.text()).toContain('PDF firmado')
    expect(wrapper.text()).toContain('Pendiente de recuperación')
    expect(wrapper.text()).toContain('Pago bloqueado por Laravel')
    expect(getApiMock).toHaveBeenCalledWith('/cliente/reservas/reservation-9/autorizacion-pago', expect.objectContaining({ timeoutMs: 15000 }))
    expect(clearPendingContractContextMock).toHaveBeenCalled()
    wrapper.unmount()
  })

  it('shows a retryable connection error when Laravel contract status cannot be queried', async () => {
    getContractStatusMock.mockRejectedValue(new Error('offline'))
    const wrapper = mount(ContractResultView)
    await flushPromises()
    expect(wrapper.text()).toContain('offline')
    expect(wrapper.text()).not.toContain('Firma verificada por Laravel.')
    wrapper.unmount()
  })

  it('cancels pending polling when the view is abandoned', async () => {
    getContractStatusMock.mockResolvedValue({ contract: { id: 'contract-55', docusign_status: 'sent' } })
    const wrapper = mount(ContractResultView)
    await flushPromises()
    wrapper.unmount()
    await vi.advanceTimersByTimeAsync(30000)
    expect(getContractStatusMock).toHaveBeenCalledTimes(1)
  })
})
