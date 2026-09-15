/* @vitest-environment jsdom */

import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { describe, expect, it, vi, beforeEach } from 'vitest'

const { routerPush, apiPost, apiPatch } = vi.hoisted(() => ({
  routerPush: vi.fn(),
  apiPost: vi.fn(),
  apiPatch: vi.fn(),
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({
    query: { tab: 'plans' },
  }),
  useRouter: () => ({
    push: routerPush,
  }),
}))

vi.mock('../lib/api', () => ({
  api: {
    post: apiPost,
    patch: apiPatch,
    delete: vi.fn(),
  },
  resolveMediaUrl: (value) => value || '',
}))

import AdminSubscriptionsSection from '../features/admin/AdminSubscriptionsSection.vue'

function mountSection(props = {}) {
  return mount(AdminSubscriptionsSection, {
    props: {
      clients: [],
      aircraft: [],
      accessPayments: [],
      subscriptionPayments: [],
      aircraftSubscriptions: [],
      billingPlans: [
        {
          id: 1,
          name: 'Acceso comercial',
          code: 'client_access_one_time',
          description: 'Acceso mensual',
          amount: 115,
          currency: 'USD',
          billing_cycle: 'monthly',
          billing_type: 'recurring_access',
          is_active: true,
          updated_at: '2026-09-14T10:00:00Z',
          preview: { total_amount: 122.59 },
        },
        {
          id: 2,
          name: 'Membresia Anual',
          code: 'client_access_yearly',
          description: 'Acceso anual',
          amount: 1000,
          currency: 'USD',
          billing_cycle: 'yearly',
          billing_type: 'recurring_access',
          is_active: false,
          updated_at: '2026-09-14T10:00:00Z',
          preview: { total_amount: 1066 },
        },
      ],
      initialTab: 'plans',
      ...props,
    },
    global: {
      plugins: [createPinia()],
    },
  })
}

describe('AdminSubscriptionsSection plans tab', () => {
  beforeEach(() => {
    apiPost.mockReset()
    apiPatch.mockReset()
    routerPush.mockReset()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('lists billing plans with monthly and yearly labels from backend data', () => {
    const wrapper = mountSection()

    expect(wrapper.text()).toContain('Acceso comercial')
    expect(wrapper.text()).toContain('client_access_one_time')
    expect(wrapper.text()).toContain('Mensual')
    expect(wrapper.text()).toContain('Membresia Anual')
    expect(wrapper.text()).toContain('client_access_yearly')
    expect(wrapper.text()).toContain('Anual')
    expect(wrapper.text()).toContain('Total estimado')
  })

  it('creates a yearly inactive plan without calculating fees in frontend', async () => {
    apiPost.mockResolvedValue({ plan: { name: 'Membresia Anual' } })
    const wrapper = mountSection({ billingPlans: [] })

    await wrapper.findAll('button').find((button) => button.text() === '+ Nuevo plan').trigger('click')
    await wrapper.find('input[type="text"]').setValue('Membresia Anual')
    const inputs = wrapper.findAll('input[type="text"]')
    await inputs[1].setValue('client_access_yearly')
    await wrapper.find('input[type="number"]').setValue('1000')
    const modal = wrapper.find('.plan-modal')
    const selects = modal.findAll('select')
    await selects[1].setValue('yearly')
    await selects[2].setValue('false')
    await wrapper.find('textarea').setValue('Acceso anual configurable')
    await wrapper.findAll('button').find((button) => button.text() === 'Guardar cambios').trigger('click')

    expect(apiPost).toHaveBeenCalledWith('/admin/billing-plans', expect.objectContaining({
      code: 'client_access_yearly',
      amount: 1000,
      currency: 'USD',
      billing_cycle: 'yearly',
      billing_type: 'recurring_access',
      is_active: false,
    }))
  })

  it('edits a plan price through backend API', async () => {
    apiPatch.mockResolvedValue({ plan: { name: 'Acceso comercial' } })
    const wrapper = mountSection()

    await wrapper.findAll('button').find((button) => button.text() === 'Editar').trigger('click')
    await wrapper.find('input[type="number"]').setValue('125')
    await wrapper.findAll('button').find((button) => button.text() === 'Guardar cambios').trigger('click')

    expect(window.confirm).toHaveBeenCalledWith(
      'Este cambio aplicara a nuevas contrataciones. Los pagos historicos no seran modificados.',
    )
    expect(apiPatch).toHaveBeenCalledWith('/admin/billing-plans/1', expect.objectContaining({
      amount: 125,
    }))
  })

  it('deactivates a plan through the status endpoint', async () => {
    apiPatch.mockResolvedValue({ plan: { name: 'Acceso comercial' } })
    const wrapper = mountSection()

    await wrapper.findAll('button').find((button) => button.text() === 'Desactivar').trigger('click')

    expect(apiPatch).toHaveBeenCalledWith('/admin/billing-plans/1/status', { is_active: false })
  })

  it('blocks invalid plan codes before calling backend', async () => {
    const wrapper = mountSection({ billingPlans: [] })

    await wrapper.findAll('button').find((button) => button.text() === '+ Nuevo plan').trigger('click')
    await wrapper.find('input[type="text"]').setValue('Plan roto')
    const inputs = wrapper.findAll('input[type="text"]')
    await inputs[1].setValue('Plan Con Espacios')
    await wrapper.find('input[type="number"]').setValue('100')
    await wrapper.findAll('button').find((button) => button.text() === 'Guardar cambios').trigger('click')

    expect(apiPost).not.toHaveBeenCalled()
  })
})
