/* @vitest-environment jsdom */
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import EmptyLegFinancialWorkspace from '../features/empty-legs/financial/EmptyLegFinancialWorkspace.vue'
import { api } from '../lib/api'

vi.mock('../stores/auth', () => ({ useAuthStore: () => ({ token: 'test', isAuthenticated: true }) }))
const mounted = []
async function open(path) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/operador/empty-legs/finanzas', component: EmptyLegFinancialWorkspace, props: { admin: false } },
      { path: '/operador/empty-legs/:id/finanzas', component: EmptyLegFinancialWorkspace, props: { admin: false } },
      { path: '/operador/empty-legs', component: EmptyLegFinancialWorkspace, props: { admin: false } },
      { path: '/admin/empty-legs/finanzas', component: EmptyLegFinancialWorkspace, props: { admin: true } },
      { path: '/admin/empty-legs/finanzas/:kind/:resourceId?', component: EmptyLegFinancialWorkspace, props: { admin: true } },
    ],
  })
  await router.push(path)
  const wrapper = mount({ template: '<RouterView />' }, { global: { plugins: [router] } })
  mounted.push(wrapper)
  await flushPromises()
  return wrapper
}
afterEach(() => { mounted.splice(0).forEach((wrapper) => wrapper.unmount()); vi.restoreAllMocks() })

describe('dashboard financiero Empty Legs', () => {
  it('usa el agregado global del proveedor y separa MXN de USD', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ currencies: {
      MXN: { booking_count: 2, contracted_minor: 20000, received_minor: 10000, refunded_minor: 0, net_received_minor: 10000, outstanding_minor: 10000, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 1, settled_bookings: 0 },
      USD: { booking_count: 1, contracted_minor: 30000, received_minor: 30000, refunded_minor: 5000, net_received_minor: 25000, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 1 },
    } })
    const wrapper = await open('/operador/empty-legs/finanzas')
    expect(get).toHaveBeenCalledWith('/operator/empty-legs/financial-summary', expect.any(Object))
    expect(wrapper.text()).toContain('MXN')
    expect(wrapper.text()).toContain('USD')
    expect(wrapper.text()).toContain('Pendiente efectivo')
    expect(wrapper.text()).toContain('no representan saldo liquidable')
  })

  it('usa el agregado real por publicación', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ currencies: { MXN: { booking_count: 1, contracted_minor: 10000, received_minor: 5000, refunded_minor: 0, net_received_minor: 5000, outstanding_minor: 5000, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 } } })
    await open('/operador/empty-legs/13/finanzas')
    expect(get).toHaveBeenCalledWith('/operator/empty-legs/13/financial-summary', expect.any(Object))
  })

  it('muestra el resumen admin y mantiene ocultas acciones financieras sin capability', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ currencies: { MXN: { booking_count: 0, contracted_minor: 0, received_minor: 0, refunded_minor: 0, net_received_minor: 0, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 } } })
    const wrapper = await open('/admin/empty-legs/finanzas')
    expect(get).toHaveBeenCalledWith('/admin/empty-legs/financial-summary', expect.any(Object))
    expect(wrapper.text()).toContain('no expone una capacidad de permiso verificable')
    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('lista pagos usando paginación server-side y sin renderizar referencias sensibles', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ payments: { data: [{ id: 'pay-1', booking_id: 42, purpose: 'deposit', status: 'succeeded', currency: 'MXN', amount_requested_minor: 50000, amount_received_minor: 50000, stripe_payment_intent_id: 'must-not-render' }], current_page: 1, last_page: 1, total: 1 } })
    const wrapper = await open('/admin/empty-legs/finanzas/pagos')
    expect(get).toHaveBeenCalledWith('/admin/empty-leg-payments', expect.objectContaining({ query: { page: 1 } }))
    expect(wrapper.text()).toContain('pay-1')
    expect(wrapper.text()).not.toContain('must-not-render')
  })

  it('envía filtros seleccionados a la consulta paginada del servidor', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ payments: { data: [], current_page: 1, last_page: 1, total: 0 } })
    const wrapper = await open('/admin/empty-legs/finanzas/pagos')
    const bookingFilter = wrapper.findAll('label').find((label) => label.text().includes('booking id'))
    await bookingFilter.get('input').setValue('42')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(get).toHaveBeenLastCalledWith('/admin/empty-leg-payments', expect.objectContaining({ query: { page: 1, booking_id: '42' } }))
  })

  it('consulta excepciones Charter con el recurso independiente', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ charter_payment_exceptions: { data: [], current_page: 1, last_page: 1, total: 0 } })
    const wrapper = await open('/admin/empty-legs/finanzas/charter')
    expect(get).toHaveBeenCalledWith('/admin/charter-payment-exceptions', expect.objectContaining({ query: { page: 1 } }))
    expect(wrapper.text()).toContain('Excepciones de pagos Charter')
  })
})
