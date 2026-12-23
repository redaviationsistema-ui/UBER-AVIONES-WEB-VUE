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
      { path: '/admin/empty-legs/finanzas', name: 'admin-empty-leg-finances', component: EmptyLegFinancialWorkspace, props: { admin: true } },
      { path: '/admin/empty-legs/finanzas/:kind/:resourceId?', name: 'admin-empty-leg-finance-resource', component: EmptyLegFinancialWorkspace, props: { admin: true } },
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
    const get = vi.spyOn(api, 'get').mockResolvedValue({ financial_scopes: { live: { financial_scope: 'live', currencies: {
      MXN: { booking_count: 2, contracted_minor: 20000, received_minor: 10000, refunded_minor: 0, net_received_minor: 10000, outstanding_minor: 10000, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 1, settled_bookings: 0 },
      USD: { booking_count: 1, contracted_minor: 30000, received_minor: 30000, refunded_minor: 5000, net_received_minor: 25000, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 1 },
    } }, test: { financial_scope: 'test', currencies: {
      MXN: { booking_count: 1, contracted_minor: 5000, received_minor: 0, refunded_minor: 0, net_received_minor: 0, outstanding_minor: 5000, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 },
      USD: { booking_count: 0, contracted_minor: 0, received_minor: 0, refunded_minor: 0, net_received_minor: 0, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 },
    } } } })
    const wrapper = await open('/operador/empty-legs/finanzas')
    expect(get).toHaveBeenCalledWith('/operator/empty-legs/financial-summary', expect.any(Object))
    expect(wrapper.text()).toContain('MXN')
    expect(wrapper.text()).toContain('USD')
    expect(wrapper.text()).toContain('Pendiente efectivo')
    expect(wrapper.text()).toContain('Ámbito LIVE')
    expect(wrapper.text()).toContain('Ámbito TEST')
    expect(wrapper.text()).toContain('Operación de prueba. Los pagos son simulados y no representan ingresos comerciales reales.')
    expect(wrapper.text()).toContain('no representan saldo liquidable')
  })

  it('usa el agregado real por publicación', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ currencies: { MXN: { booking_count: 1, contracted_minor: 10000, received_minor: 5000, refunded_minor: 0, net_received_minor: 5000, outstanding_minor: 5000, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 } } })
    await open('/operador/empty-legs/13/finanzas')
    expect(get).toHaveBeenCalledWith('/operator/empty-legs/13/financial-summary', expect.any(Object))
  })

  it('expone el ámbito TEST confirmado y los indicadores cero para una publicación sin reservaciones', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ financial_scope: 'test', is_test: true, currencies: {
      MXN: { booking_count: 0, contracted_minor: 0, received_minor: 0, refunded_minor: 0, net_received_minor: 0, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 },
      USD: { booking_count: 0, contracted_minor: 0, received_minor: 0, refunded_minor: 0, net_received_minor: 0, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 },
    } })
    const wrapper = await open('/operador/empty-legs/5/finanzas')
    expect(get).toHaveBeenCalledWith('/operator/empty-legs/5/financial-summary', expect.any(Object))
    expect(wrapper.text()).toContain('Ámbito TEST')
    expect(wrapper.text()).toContain('Operación de prueba. Los pagos son simulados y no representan ingresos comerciales reales.')
    expect(wrapper.text()).toContain('0.00 MXN')
  })

  it('muestra un error de backend sin inventar saldos cuando falla el resumen', async () => {
    vi.spyOn(api, 'get').mockRejectedValue(Object.assign(new Error('server error'), { status: 500 }))
    const wrapper = await open('/operador/empty-legs/5/finanzas')
    expect(wrapper.text()).toContain('Laravel no pudo consultar la información financiera')
    expect(wrapper.text()).not.toContain('$0.00')
  })

  it('muestra el resumen admin y mantiene ocultas acciones financieras sin capability', async () => {
    const get = vi.spyOn(api, 'get').mockImplementation(async (path) => path.endsWith('/financial-capabilities') ? { capabilities: { can_view_financials: true, can_request_refunds: false, can_reconcile_payments: false, can_reconcile_refunds: false, can_resolve_exceptions: false, can_view_charter_exceptions: true } } : { currencies: { MXN: { booking_count: 0, contracted_minor: 0, received_minor: 0, refunded_minor: 0, net_received_minor: 0, outstanding_minor: 0, pending_refund_obligations_minor: 0, open_exceptions: 0, processing_payments: 0, settled_bookings: 0 } } })
    const wrapper = await open('/admin/empty-legs/finanzas')
    expect(get).toHaveBeenCalledWith('/admin/empty-legs/financial-capabilities', expect.any(Object))
    expect(get).toHaveBeenCalledWith('/admin/empty-legs/financial-summary', expect.any(Object))
    expect(wrapper.text()).toContain('Cada acción financiera se habilita únicamente con el permiso correspondiente')
    expect(wrapper.findAll('button')).toHaveLength(0)
  })

  it('lista pagos usando paginación server-side y sin renderizar referencias sensibles', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ capabilities: { can_view_financials: true }, payments: { data: [{ id: 'pay-1', booking_id: 42, purpose: 'deposit', status: 'succeeded', currency: 'MXN', amount_requested_minor: 50000, amount_received_minor: 50000, stripe_payment_intent_id: 'must-not-render' }], current_page: 1, last_page: 1, total: 1 } })
    const wrapper = await open('/admin/empty-legs/finanzas/pagos')
    expect(get).toHaveBeenCalledWith('/admin/empty-leg-payments', expect.objectContaining({ query: { page: 1 } }))
    expect(wrapper.text()).toContain('pay-1')
    expect(wrapper.text()).not.toContain('must-not-render')
  })

  it('envía filtros seleccionados a la consulta paginada del servidor', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ capabilities: { can_view_financials: true }, payments: { data: [], current_page: 1, last_page: 1, total: 0 } })
    const wrapper = await open('/admin/empty-legs/finanzas/pagos')
    const bookingFilter = wrapper.findAll('.elfw-filters label').find((label) => label.text() === 'Reservación')
    await bookingFilter.get('input').setValue('42')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(get).toHaveBeenLastCalledWith('/admin/empty-leg-payments', expect.objectContaining({ query: { page: 1, booking_id: '42' } }))
  })

  it('consulta excepciones Charter con el recurso independiente', async () => {
    const get = vi.spyOn(api, 'get').mockImplementation(async (path) => path.endsWith('/financial-capabilities') ? { capabilities: { can_view_financials: true, can_request_refunds: false, can_reconcile_payments: false, can_reconcile_refunds: false, can_resolve_exceptions: false, can_view_charter_exceptions: true } } : { charter_payment_exceptions: { data: [], current_page: 1, last_page: 1, total: 0 } })
    const wrapper = await open('/admin/empty-legs/finanzas/charter')
    expect(get).toHaveBeenCalledWith('/admin/charter-payment-exceptions', expect.objectContaining({ query: { page: 1 } }))
    expect(wrapper.text()).toContain('Excepciones de pagos Charter')
  })

  it('envía reembolso solo con capability efectiva, confirmación y clave idempotente', async () => {
    const capabilities = { can_view_financials: true, can_request_refunds: true, can_reconcile_payments: false, can_reconcile_refunds: false, can_resolve_exceptions: false, can_view_charter_exceptions: true }
    vi.spyOn(api, 'get').mockImplementation(async (path) => {
      if (path.endsWith('/financial-capabilities')) return { capabilities }
      if (path === '/admin/empty-leg-payments/pay-1') return { payment: { id: 'pay-1', status: 'succeeded', currency: 'MXN', refunds: [] } }
      return { payments: { data: [], current_page: 1, last_page: 1, total: 0 } }
    })
    const post = vi.spyOn(api, 'post').mockResolvedValue({ refund: { id: 'refund-1', status: 'pending' } })
    const wrapper = await open('/admin/empty-legs/finanzas/pagos/pay-1')
    expect(wrapper.get('.elfw-action button[type=submit]').text()).toBe('Solicitar reembolso')
    await wrapper.get('input[type="number"]').setValue('2500')
    await wrapper.get('textarea').setValue('Importe autorizado por revisión de soporte')
    await wrapper.get('input[type="checkbox"]').setValue(true)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(post).toHaveBeenCalledWith('/admin/empty-leg-payments/pay-1/refunds', { amount_minor: 2500, reason: 'Importe autorizado por revisión de soporte' }, expect.objectContaining({ retryOtherBackends: false, headers: expect.objectContaining({ 'Idempotency-Key': expect.any(String) }) }))
    expect(wrapper.text()).toContain('La solicitud de reembolso fue registrada.')
  })
})
