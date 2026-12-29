/* @vitest-environment jsdom */

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import AdminReservationsSection from '../features/admin/AdminReservationsSection.vue'

const reservation = {
  id: 115,
  clientName: 'Cliente Prueba',
  clientCompany: 'Cuenta individual',
  route: 'MMTO -> MMMM',
  aircraft: 'LEGACY 600',
  departure: '2026-05-31T15:00:00.000000Z',
  status: 'contract_pending',
  workflowStatus: 'contract_pending',
  contractStatus: 'generated',
  paymentStatus: 'Pendiente de pago',
  adminFlowState: 'active',
  raw: {},
}

describe('AdminReservationsSection', () => {
  it('renders the backend flow error inside the admin flow form', () => {
    const wrapper = mount(AdminReservationsSection, {
      props: {
        reservations: [reservation],
        flowErrorMessage:
          'No puedes mover el vuelo a tracking en vivo sin una sobrecargo asignada.',
      },
    })

    expect(wrapper.text()).toContain(
      'No puedes mover el vuelo a tracking en vivo sin una sobrecargo asignada.',
    )
  })

  it('separates client itinerary legs from operational return-to-base details', () => {
    const wrapper = mount(AdminReservationsSection, {
      props: {
        reservations: [
          {
            ...reservation,
            raw: {
              currency: 'USD',
              legs: [
                { origin: 'MMMX', destination: 'MMTO' },
                { origin: 'MMTO', destination: 'MMSD' },
              ],
              pricing_context: {
                return_to_base: {
                  required: true,
                  origin_icao: 'MMSD',
                  destination_icao: 'MMMX',
                  distance_nm: 850,
                  cost: 2400,
                },
              },
            },
          },
        ],
      },
    })

    expect(wrapper.text()).toContain('Tramos comerciales del cliente')
    expect(wrapper.text()).toContain('MMTO → MMSD')
    expect(wrapper.text()).toContain('Regreso operativo a base')
    expect(wrapper.text()).toContain('MMSD → MMMX')
    expect(wrapper.text()).toContain('2,400.00')
    expect(wrapper.text()).not.toContain('Tramo 3: MMSD → MMMX')
  })
})
