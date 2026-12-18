/* @vitest-environment jsdom */
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import EmptyLegOperationsWorkspace from '../features/empty-legs/operations/EmptyLegOperationsWorkspace.vue'
import EmptyLegCompletionAction from '../features/empty-legs/operations/EmptyLegCompletionAction.vue'
import BookingRescheduleProposals from '../features/empty-legs/bookings/BookingRescheduleProposals.vue'
import { emptyLegNotificationLabel } from '../features/empty-legs/operations/emptyLegNotificationCatalog'
import { api } from '../lib/api'

vi.mock('../stores/auth', () => ({ useAuthStore: () => ({ token: 'test', isAuthenticated: true }) }))
const mounted = []
function routerFor(component = EmptyLegOperationsWorkspace) {
  return createRouter({ history: createMemoryHistory(), routes: [
    { path: '/operador/empty-legs/operacion', name: 'operator-empty-leg-operations', component, props: { admin: false } },
    { path: '/operador/empty-legs/finanzas', name: 'operator-empty-leg-finances-overview', component, props: { admin: false } },
    { path: '/admin/empty-legs/operacion', name: 'admin-empty-leg-operations', component, props: { admin: true } },
    { path: '/admin/empty-legs/finanzas', name: 'admin-empty-leg-finances', component, props: { admin: true } },
    { path: '/admin/empty-legs/finanzas/:kind/:resourceId?', name: 'admin-empty-leg-finance-resource', component, props: { admin: true } },
    { path: '/operador/empty-legs/:id/reservaciones/:bookingId?', name: 'operator-empty-leg-bookings', component: { template: '<div>Detalle de reserva</div>' } },
    { path: '/admin/empty-legs/reservaciones/:bookingId?', name: 'admin-empty-leg-bookings', component: { template: '<div>Detalle admin</div>' } },
    { path: '/operador/empty-legs/:id?', name: 'operator-empty-legs', component: { template: '<div>Detalle de vuelo</div>' } },
    { path: '/admin/empty-legs/publicaciones/:id?', name: 'admin-empty-legs', component: { template: '<div>Publicación admin</div>' } },
    { path: '/admin/empty-legs/finanzas/:kind/:resourceId?', name: 'admin-empty-leg-finance-resource', component: { template: '<div>Detalle financiero</div>' } },
  ] })
}
async function open(path) {
  const router = routerFor()
  await router.push(path)
  const wrapper = mount({ template: '<RouterView />' }, { global: { plugins: [router] } })
  mounted.push(wrapper)
  await flushPromises()
  return { wrapper, router }
}
const paginator = (data = [], page = 1) => ({ data, current_page: page, last_page: 2, total: 21 })
afterEach(() => { mounted.splice(0).forEach((wrapper) => wrapper.unmount()); vi.restoreAllMocks() })

describe('centro operativo Empty Legs', () => {
  it('carga notificaciones paginadas, contador y filtro real types[]', async () => {
    const get = vi.spyOn(api, 'get').mockImplementation(async (path, options = {}) => {
      if (path.endsWith('unread-count')) return { unread_count: 2 }
      if (path.includes('notifications')) return { notifications: paginator([{ id: 11, type: 'empty_legs.payment.verified', title: 'Pago verificado', message: 'Estado del servidor', data: { domain: 'empty_legs', booking_id: 51, destination: 'provider.empty_leg_booking' }, read_at: null, created_at: '2026-12-14T12:00:00Z' }]), unread_count: 2 }
      if (path.endsWith('completions')) return { completions: paginator([]) }
      throw new Error(path)
    })
    const { wrapper } = await open('/operador/empty-legs/operacion')
    expect(wrapper.text()).toContain('Sin leer en tu cuenta: 2')
    expect(wrapper.text()).toContain('Pago verificado')
    expect(wrapper.text()).not.toContain('empty_legs.payment.verified')
    expect(wrapper.findAll('optgroup').map((group) => group.attributes('label'))).toEqual(
      expect.arrayContaining(['Pagos y reembolsos', 'Operaciones de vuelo']),
    )
    expect(wrapper.findAll('.elo-nav a').filter((link) => link.text() === 'Mis Empty Legs')).toHaveLength(1)
    await wrapper.get('select').setValue('empty_legs.payment.verified')
    await flushPromises()
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-notifications', expect.objectContaining({ query: expect.objectContaining({ 'types[]': 'empty_legs.payment.verified' }) }))
    expect(wrapper.text()).toContain('Estado del servidor')
  })

  it('traduce eventos conocidos y evita exponer identificadores desconocidos', () => {
    expect(emptyLegNotificationLabel('empty_legs.booking.held')).toBe('Nuevo apartado')
    expect(emptyLegNotificationLabel('empty_legs.reschedule.proposed')).toBe('Cambio de horario propuesto')
    expect(emptyLegNotificationLabel('empty_legs.future.internal_code')).toBe('Actualización del vuelo')
  })

  it('consulta Laravel y valida la propiedad de la reservación antes de navegar desde notificación', async () => {
    const get = vi.spyOn(api, 'get').mockImplementation(async (path) => {
      if (path.includes('unread-count')) return { unread_count: 1 }
      if (path.includes('notifications')) return { notifications: paginator([{ id: 10, type: 'empty_legs.reschedule.proposed', title: 'Propuesta', message: 'Hay una propuesta', data: { domain: 'empty_legs', booking_id: 51, destination: 'provider.empty_leg_booking' }, read_at: null }]) }
      if (path.endsWith('/51')) return { booking: { id: 51, empty_leg: { id: 13 } } }
      if (path.endsWith('completions')) return { completions: paginator([]) }
      throw new Error(path)
    })
    const post = vi.spyOn(api, 'post').mockResolvedValue({ notification: { id: 10, read_at: '2026-12-14T12:00:00Z' } })
    const { wrapper, router } = await open('/operador/empty-legs/operacion')
    await wrapper.get('tbody button').trigger('click')
    await flushPromises()
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/51', expect.any(Object))
    expect(post).toHaveBeenCalledWith('/operator/empty-leg-notifications/10/read', {}, expect.any(Object))
    expect(router.currentRoute.value.name).toBe('operator-empty-leg-bookings')
    expect(router.currentRoute.value.params).toMatchObject({ id: '13', bookingId: '51' })
  })

  it('mantiene navegación cerrada ante destinos externos o tipo ajeno', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (path) => path.includes('unread-count') ? { unread_count: 1 } : path.includes('notifications') ? { notifications: paginator([{ id: 10, type: 'charter.paid', title: 'No autorizado', data: { destination: 'https://evil.test' } }]) } : { completions: paginator([]) })
    const { wrapper, router } = await open('/operador/empty-legs/operacion')
    await wrapper.get('tbody button').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('operator-empty-leg-operations')
    expect(wrapper.text()).toContain('Esta notificación no corresponde a una operación Empty Legs.')
  })

  it('supervisa propuestas con filtro de estado paginado para administración', async () => {
    const get = vi.spyOn(api, 'get').mockImplementation(async (path) => {
      if (path.includes('unread-count')) return { unread_count: 0 }
      if (path.includes('notifications')) return { notifications: paginator([]) }
      if (path.includes('reschedule-proposals')) return { proposals: paginator([{ uuid: 'proposal-uuid', booking_id: 51, original_departure_at: '2026-12-20T12:00:00Z', original_arrival_at: '2026-12-20T13:00:00Z', proposed_departure_at: '2026-12-21T12:00:00Z', proposed_arrival_at: '2026-12-21T13:00:00Z', reason: 'Cambio operativo autorizado', status: 'proposed' }]) }
      if (path.includes('completions')) return { completions: paginator([]) }
      throw new Error(path)
    })
    const { wrapper } = await open('/admin/empty-legs/operacion')
    await wrapper.get('[aria-label="Secciones operativas"] button:nth-child(2)').trigger('click')
    await flushPromises()
    expect(get).toHaveBeenCalledWith('/admin/empty-leg-reschedule-proposals', expect.objectContaining({ query: { page: 1, per_page: 25 } }))
    expect(wrapper.text()).toContain('#51')
    expect(wrapper.text()).not.toContain('proposal-uuid')
  })
})

describe('finalización y propuesta de reprogramación', () => {
  it('exige confirmación explícita y nota para registrar una finalización autorizada', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ completions: { data: [], current_page: 1, last_page: 1 } })
    const post = vi.spyOn(api, 'post').mockResolvedValue({ completion: { id: 1, empty_leg_id: 13, completion_note: 'Servicio realizado conforme al itinerario aprobado.', completed_at: '2026-12-14T12:00:00Z' }, financial_obligations_changed: false })
    const wrapper = mount(EmptyLegCompletionAction, { props: { leg: { id: 13, departure_at: '2026-12-13T12:00:00Z', origin_airport: { timezone: 'America/Mexico_City' } } } })
    mounted.push(wrapper)
    await flushPromises()
    await wrapper.get('textarea').setValue('Servicio realizado conforme al itinerario aprobado.')
    expect(wrapper.get('button[type="submit"]').attributes('disabled')).toBeDefined()
    await wrapper.get('input[type="checkbox"]').setValue(true)
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(post).toHaveBeenCalledWith('/operator/empty-legs/13/complete', { service_performed: true, completion_note: 'Servicio realizado conforme al itinerario aprobado.' }, expect.any(Object))
    expect(wrapper.text()).toContain('Las obligaciones financieras no cambiaron')
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-completions', expect.objectContaining({ query: { page: 1 } }))
  })

  it('crea propuesta solo con horario explícito UTC y conserva seguimiento del booking', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({ proposals: { data: [], current_page: 1, last_page: 1 } })
    const post = vi.spyOn(api, 'post').mockResolvedValue({ proposal: { uuid: 'proposal-uuid', status: 'proposed' }, operation_changed: false })
    const wrapper = mount(BookingRescheduleProposals, { props: { booking: { id: 51, status: 'confirmed', empty_leg: { departure_at: '2026-12-20T12:00:00Z', arrival_at: '2026-12-20T13:00:00Z', origin_airport: { timezone: 'UTC' }, destination_airport: { timezone: 'UTC' } } } } })
    mounted.push(wrapper)
    await flushPromises()
    await wrapper.findAll('input')[0].setValue('2026-12-22T10:00')
    await wrapper.findAll('input')[1].setValue('2026-12-22T11:00')
    await wrapper.get('textarea').setValue('Reprogramación operativa por mantenimiento de aeropuerto.')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    expect(post).toHaveBeenCalledWith('/operator/empty-leg-bookings/51/reschedule-proposals', expect.objectContaining({ proposed_departure_at: expect.stringMatching(/Z$/), proposed_arrival_at: expect.stringMatching(/Z$/), reason: 'Reprogramación operativa por mantenimiento de aeropuerto.' }), expect.any(Object))
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/51/reschedule-proposals', expect.any(Object))
    expect(wrapper.text()).toContain('El itinerario actual no cambió')
  })
})
