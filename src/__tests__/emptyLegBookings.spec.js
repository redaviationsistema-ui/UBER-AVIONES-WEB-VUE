/* @vitest-environment jsdom */

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import EmptyLegBookings from '../features/empty-legs/bookings/EmptyLegBookings.vue'
import PublicationInventory from '../features/empty-legs/bookings/PublicationInventory.vue'
import { inventorySummary } from '../features/admin/empty-legs/adminEmptyLegDisplay'
import {
  bookingFacts,
  effectiveStatus,
  recordDate,
} from '../features/empty-legs/bookings/bookingDisplay'
import { api } from '../lib/api'

vi.mock('../stores/auth', () => ({
  useAuthStore: () => ({ token: 'fixture', isAuthenticated: true }),
}))

const admin = '/admin/empty-legs/reservaciones'
const operator = '/operador/empty-legs/13/reservaciones'
const server = '2026-12-09T20:00:00.000000Z'
const row = (id = 61, values = {}) => ({
  id,
  folio: 'fixture-folio-' + id,
  publication_id: 31,
  status: 'held',
  quantity: 2,
  unit_price_minor: 245000,
  total_minor: 490000,
  currency: 'MXN',
  deposit_percent: 50,
  deposit_minor: 245000,
  balance_minor: 245000,
  held_at: '2026-12-09T19:59:30.000000Z',
  expires_at: '2026-12-09T20:00:30.000000Z',
  passengers: [{ full_name: 'Nombre que el portal no debe mostrar' }],
  empty_leg: { id: 13, provider_id: 4, aircraft: { model: 'Citation local' } },
  ...values,
})
const list = (data, page = 1, total = data.length, last = 1) => ({
  server_time: server,
  bookings: { data, current_page: page, total, last_page: last },
})
const wrappers = []
let get

async function open(path) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: admin + '/:bookingId?',
        name: 'admin-empty-leg-bookings',
        component: EmptyLegBookings,
      },
      {
        path: '/admin/empty-legs/finanzas',
        name: 'admin-empty-leg-finances',
        component: EmptyLegBookings,
      },
      {
        path: '/admin/empty-legs/contratos',
        name: 'admin-empty-leg-contracts',
        component: EmptyLegBookings,
      },
      {
        path: '/operador/empty-legs/:id/reservaciones/:bookingId?',
        name: 'operator-empty-leg-bookings',
        component: EmptyLegBookings,
      },
      {
        path: '/operador/empty-legs/:id/finanzas',
        name: 'operator-empty-leg-finances',
        component: EmptyLegBookings,
      },
      {
        path: '/operador/empty-legs/:id?',
        name: 'operator-empty-legs',
        component: EmptyLegBookings,
      },
      {
        path: '/admin/empty-legs/publicaciones/:id?',
        name: 'admin-empty-legs',
        component: EmptyLegBookings,
      },
    ],
  })
  await router.push(path)
  const wrapper = mount(EmptyLegBookings, {
    props: { admin: path.startsWith(admin) },
    global: { plugins: [router] },
  })
  wrappers.push(wrapper)
  await flushPromises()
  return { router, wrapper }
}

beforeEach(() => {
  get = vi.spyOn(api, 'get')
})
afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('Supervisión de reservaciones de Empty Legs', () => {
  it('limita el listado al vuelo y conserva la página al navegar entre listado y detalle', async () => {
    get
      .mockResolvedValueOnce(list([row()], 2, 21, 3))
      .mockResolvedValueOnce({ booking: row(), server_time: server })
      .mockResolvedValueOnce({ contract_state: { booking_id: 61, status: 'pending_settlement', eligible: false, document_available: false, signature_status: 'not_started', reasons: [] } })
      .mockResolvedValueOnce({ payments: [] })
      .mockResolvedValueOnce({ refunds: [] })
    const { wrapper, router } = await open(operator + '?page=2&publication_page=3')
    expect(get).toHaveBeenCalledExactlyOnceWith(
      '/operator/empty-legs/13/bookings',
      expect.objectContaining({ query: { page: 2 } }),
    )
    expect(wrapper.get('a[aria-label="Detalle de reservación 61"]').attributes('href')).toBe(
      operator + '/61?page=2&publication_page=3',
    )
    expect(wrapper.get('a[href*="page=3"]').exists()).toBe(true)
    await router.push(operator + '/61?page=2&publication_page=3')
    await flushPromises()
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/61', expect.any(Object))
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/61/payments', expect.any(Object))
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/61/refunds', expect.any(Object))
    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/61/contract', expect.any(Object))
    expect(wrapper.get('h1').text()).toContain('#61')
    const back = wrapper.findAll('nav a').find((link) => link.text() === 'Reservaciones')
    expect(back.attributes('href')).toBe(operator + '?page=2&publication_page=3')
    expect(wrapper.text()).not.toContain('Nombre que')
    expect(wrapper.findAll('button').map((button) => button.text())).toEqual(['Actualizar', 'Actualizar propuestas'])
  })

  it('muestra en proveedor únicamente el estado contractual permitido y no ofrece operaciones administrativas', async () => {
    get
      .mockResolvedValueOnce({ booking: row(61), server_time: server })
      .mockResolvedValueOnce({
        contract_state: {
          booking_id: 61,
          status: 'template_pending',
          eligible: false,
          signature_status: 'not_started',
          document_available: false,
          reasons: ['approved_template_unavailable'],
          contract_id: null,
          actions: { view: true, view_document: false, download_signed_document: false, generate: false, sign: false },
        },
      })
      .mockResolvedValueOnce({ payments: [] })
      .mockResolvedValueOnce({ refunds: [] })
    const { wrapper } = await open(operator + '/61')

    expect(get).toHaveBeenCalledWith('/operator/empty-leg-bookings/61/contract', expect.any(Object))
    expect(wrapper.text()).toContain('Plantilla pendiente')
    expect(wrapper.text()).toContain('documentación contractual todavía no está disponible')
    expect(wrapper.text()).not.toContain('Nombre que el portal no debe mostrar')
    expect(wrapper.text()).not.toContain('Descargar')
    expect(wrapper.text()).not.toContain('Aprobar')
    expect(wrapper.find('a[href*="contract_id"]').exists()).toBe(false)
  })

  it('muestra el estado contractual real en booking admin y enlaza al contrato existente', async () => {
    get.mockResolvedValue({
      booking: row(61, { financial_status: 'paid' }),
      server_time: server,
      contract_state: {
        booking_id: 61,
        contract: null,
        contract_id: 31,
        status: 'document_available',
        eligible: true,
        signature_status: 'not_started',
        document_available: true,
        reasons: [],
        actions: { view: true, view_history: true, generate: false, view_document: true, sign: false },
      },
    })
    const { wrapper } = await open(admin + '/61')

    expect(wrapper.text()).toContain('Documento disponible')
    expect(wrapper.text()).toContain('Elegible')
    expect(wrapper.get('a[href="/admin/empty-legs/contratos?contract_id=31"]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('estado, elegibilidad ni acciones contractuales')
  })

  it.each([403, 404])('representa un rechazo HTTP %s sin datos', async (status) => {
    get.mockRejectedValue({ status })
    const { wrapper } = await open(operator + '/61')
    expect(wrapper.get('[role=alert]').text()).toMatch(/propietario|alcance/)
    expect(wrapper.text()).not.toContain('Condiciones pactadas')
  })

  it('rechaza la reservación de otro vuelo hasta cuando el recurso pertenece al mismo proveedor', async () => {
    get.mockResolvedValue({ booking: row(61, { empty_leg: { id: 99 } }), server_time: server })
    const { wrapper } = await open(operator + '/61')
    expect(wrapper.get('[role=alert]').text()).toContain('fuera del alcance')
    expect(wrapper.text()).not.toContain('fixture-folio')
  })

  it('rechaza identificadores inválidos antes de consultar la API', async () => {
    const { wrapper } = await open(operator + '/0')
    expect(wrapper.get('[role=alert]').text()).toContain('no es válido')
    expect(get).not.toHaveBeenCalled()
  })

  it('envía filtros globales combinados, reinicia página y conserva la consulta en detalle', async () => {
    get
      .mockResolvedValueOnce(list([row()], 2, 44, 3))
      .mockResolvedValueOnce(list([row(62, { status: 'cancelled' })]))
      .mockResolvedValueOnce({ booking: row(62), server_time: server })
    const { wrapper, router } = await open(admin + '?page=2')
    expect(wrapper.get('table [aria-label="Detalle de reservación 61"]').exists()).toBe(true)
    await wrapper.get('[name=status]').setValue('cancelled')
    await wrapper.get('[name=provider_id]').setValue('4')
    await wrapper.get('[name=publication_id]').setValue('31')
    await wrapper.get('[name=created_from]').setValue('2026-12-06')
    await wrapper.get('[name=created_to]').setValue('2026-12-09')
    await wrapper.get('form').trigger('submit')
    await flushPromises()
    const query = {
      status: 'cancelled',
      provider_id: '4',
      publication_id: '31',
      created_from: '2026-12-06',
      created_to: '2026-12-09',
    }
    expect(get).toHaveBeenLastCalledWith(
      '/admin/empty-leg-bookings',
      expect.objectContaining({ query: { ...query, page: 1 } }),
    )
    expect(router.currentRoute.value.query).toEqual(query)
    const detail = wrapper.get('[aria-label="Detalle de reservación 62"]').attributes('href')
    await router.push(detail)
    await flushPromises()
    expect(get).toHaveBeenLastCalledWith('/admin/empty-leg-bookings/62', expect.any(Object))
    expect(wrapper.text()).toContain('Proveedor #4')
    expect(wrapper.text()).not.toContain('Nombre que')
    expect(new URL(detail, 'https://example.test').searchParams.get('provider_id')).toBe('4')
  })

  it('valida fechas e identificadores en los filtros antes de enviarlos', async () => {
    get.mockResolvedValue(list([]))
    const { wrapper } = await open(admin)
    await wrapper.get('[name=provider_id]').setValue('0')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('[role=alert]').text()).toContain('positivos')
    await wrapper.get('[name=provider_id]').setValue('')
    await wrapper.get('[name=created_from]').setValue('2026-12-10')
    await wrapper.get('[name=created_to]').setValue('2026-12-01')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.get('[role=alert]').text()).toContain('fecha final')
    expect(get).toHaveBeenCalledTimes(1)
  })

  it('cancela la consulta previa y conserva el resultado nuevo aunque el transporte ignore la señal', async () => {
    let resolveOld
    get
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveOld = resolve
          }),
      )
      .mockResolvedValueOnce(list([]))
    const { router, wrapper } = await open(admin)
    expect(wrapper.get('[role=status]').text()).toContain('Cargando')
    await router.push(admin + '?status=expired')
    await flushPromises()
    expect(get.mock.calls[0][1].signal.aborted).toBe(true)
    expect(wrapper.get('[role=status]').text()).toContain('No hay reservaciones')
    resolveOld(list([row()]))
    await flushPromises()
    expect(wrapper.text()).not.toContain('fixture-folio')
  })

  it('refresca una sola vez al vencimiento visible usando el reloj del servidor', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    get.mockResolvedValueOnce(list([row()])).mockResolvedValueOnce({
      ...list([row()]),
      server_time: '2026-12-09T20:00:31.000000Z',
    })
    const { wrapper } = await open(admin)
    expect(wrapper.get('[data-state=held]').text()).toBe('Apartado vigente')
    await vi.advanceTimersByTimeAsync(30_100)
    await flushPromises()
    expect(get).toHaveBeenCalledTimes(2)
    expect(wrapper.get('[data-state=expired]').text()).toBe('Vencido')
    await vi.advanceTimersByTimeAsync(60_000)
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('muestra errores de consulta y permite reintentar una lectura', async () => {
    get.mockRejectedValueOnce({ status: 503 }).mockResolvedValueOnce(list([row()]))
    const { wrapper } = await open(admin)
    expect(wrapper.get('[role=alert]').text()).toContain('no está disponible')
    await wrapper.get('button.ael-button').trigger('click')
    await flushPromises()
    expect(wrapper.get('table').text()).toContain('4,900.00 MXN')
    expect(wrapper.get('.ael-scroll').attributes('tabindex')).toBe('0')
  })

  it.each([0, 50, 100])(
    'presenta el anticipo pactado de %s y conserva USD sin recalcular',
    (percent) => {
      const booking = row(61, {
        currency: 'USD',
        deposit_percent: percent,
        deposit_minor: 102,
        balance_minor: 505,
        total_minor: 607,
      })
      expect(Object.fromEntries(bookingFacts(booking))).toMatchObject({
        'Total pactado': '6.07 USD',
        'Anticipo requerido': '1.02 USD',
        'Porcentaje de anticipo': percent + '%',
        'Saldo tras cubrir el anticipo': '5.05 USD',
      })
    },
  )

  it('conserva estados y fechas del servidor y acepta campos opcionales ausentes', () => {
    for (const status of ['expired', 'cancelled', 'confirmed', 'completed']) {
      expect(effectiveStatus(row(61, { status }), Date.parse(server))).toBe(status)
    }
    expect(effectiveStatus(row(), Date.parse('2026-12-09T20:01:00Z'))).toBe('expired')
    expect(recordDate(server)).toContain('UTC')
    expect(recordDate(undefined)).toBe('—')
    expect(bookingFacts(row(61, { balance_minor: null })).at(-1)[1]).toBe('—')
  })

  it('presenta inventario completo, distingue agotado y respeta datos ausentes', async () => {
    expect(inventorySummary({ available_seats: 4, can_book: false, availability_status: 'bookings_disabled' }))
      .toBe('4 disponibles · Apartados no habilitados')
    expect(inventorySummary({ available_seats: 0, can_book: false }))
      .toBe('Disponibilidad no confirmada')
    const wrapper = mount(PublicationInventory, { props: { publication: { offered_seats: 3 } } })
    wrappers.push(wrapper)
    expect(wrapper.text()).toContain('No pudimos consultar la disponibilidad completa de este vuelo.')
    expect(wrapper.text()).not.toContain('Agotado')
    await wrapper.setProps({
      publication: {
        status: 'published',
        offered_seats: 3,
        held_seats: 2,
        confirmed_seats: 1,
        available_seats: 0,
        can_book: false,
        availability_status: 'sold_out',
        booking_deadline_at: '2035-06-10T14:00:00Z',
      },
    })
    expect(wrapper.findAll('dd').map((node) => node.text())).toEqual(['3', '2', '1', '0'])
    expect(wrapper.text()).toContain('Agotado')
    await wrapper.setProps({
      publication: {
        status: 'paused',
        offered_seats: 3,
        held_seats: 2,
        confirmed_seats: 0,
        available_seats: 1,
        can_book: false,
      },
    })
    expect(wrapper.text()).toContain('Fuera de venta')
    expect(wrapper.text()).not.toContain('Agotado')
    await wrapper.setProps({
      publication: {
        status: 'published',
        offered_seats: 5,
        held_seats: 1,
        confirmed_seats: 1,
        available_seats: 3,
        can_book: false,
        availability_status: 'bookings_disabled',
        booking_deadline_at: '2035-06-10T14:00:00Z',
      },
    })
    expect(wrapper.text()).toContain('Apartados no habilitados')
    expect(wrapper.text()).not.toContain('Agotado')
    await wrapper.setProps({
      publication: {
        offered_seats: 5,
        held_seats: 1,
        confirmed_seats: 1,
        available_seats: 3,
        availability_status: 'unknown',
      },
    })
    expect(wrapper.text()).toContain('Disponibilidad no confirmada')
    await wrapper.setProps({
      publication: {
        status: 'published',
        offered_seats: 5,
        held_seats: 1,
        confirmed_seats: 1,
        available_seats: 3,
        can_book: false,
        availability_status: 'closed',
      },
    })
    expect(wrapper.text()).toContain('Reservaciones cerradas')
    await wrapper.setProps({
      publication: {
        status: 'published',
        offered_seats: 3,
        held_seats: 3,
        confirmed_seats: 0,
        available_seats: 0,
        can_book: false,
      },
    })
    expect(wrapper.text()).toContain('Disponibilidad no confirmada')
    expect(wrapper.text()).not.toContain('Agotado')
  })
})
