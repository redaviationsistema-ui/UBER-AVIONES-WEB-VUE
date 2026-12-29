/* @vitest-environment jsdom */

import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import OperatorRequestsSection from '../features/operator/secciones/operaciones/OperatorRequestsSection.vue'

describe('OperatorRequestsSection', () => {
  it('shows backend operational segments separately from client legs', () => {
    const request = {
      id: 12,
      client: 'Cliente Charter',
      status: 'Pendiente',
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
    }
    const wrapper = mount(OperatorRequestsSection, {
      props: {
        requestForm: {},
        requestErrors: {},
        requests: [request],
        selectedRequest: request,
        flightTypes: [],
        packages: [],
        vipLevels: [],
        requestStates: [],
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
