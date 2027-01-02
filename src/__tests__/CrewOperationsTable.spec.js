import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CrewOperationsTable from '../features/admin/crew/operations/CrewOperationsTable.vue'

function renderState(workflowStatus, paymentState = '') {
  return mount(CrewOperationsTable, {
    props: {
      operations: [{
        id: 331,
        workflowStatus,
        status: workflowStatus,
        paymentState,
        folio: 'RA-331',
        route: 'MMTO - MMMX',
        origin: 'MMTO',
        destination: 'MMMX',
      }],
      selectedOperationId: null,
      operationDisplayClient: () => 'Cliente: Red Sky',
      operationDisplayCrew: () => 'Pendiente asignar',
      operationCrewStateLabel: () => 'Sin asignar',
      operationAssignmentBadgeLabel: () => 'Sin asignar',
      operationDisplayState: () => 'Estado operativo',
      formatDateTime: () => 'Salida programada',
    },
  })
}

describe('crew operations financial status presentation', () => {
  it.each([
    ['payment_pending', 'pending', 'Pago pendiente', 'pending'],
    ['contract_signed', 'pending', 'Pago pendiente', 'pending'],
    ['contract_signed', 'processing', 'Pago en procesamiento', 'processing'],
    ['contract_signed', 'partially_paid', 'Pago parcial', 'partial'],
    ['payment_confirmed', 'paid', 'Pago confirmado', 'paid'],
    ['contract_signed', 'payment_failed', 'Pago fallido', 'failed'],
    ['cancelled', 'pending', 'Cancelada', 'cancelled'],
  ])('shows %s state with the expected existing label and tone', (workflow, payment, label, tone) => {
    const wrapper = renderState(workflow, payment)
    const state = wrapper.get('.inline-badge--state')

    expect(state.text()).toBe(label)
    expect(state.attributes('data-tone')).toBe(tone)
  })
})
