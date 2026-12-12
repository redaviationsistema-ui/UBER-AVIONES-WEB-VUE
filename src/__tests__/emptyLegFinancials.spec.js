/* @vitest-environment jsdom */

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import EmptyLegBookings from '../features/empty-legs/bookings/EmptyLegBookings.vue'
import BookingFinancialPageSummary from '../features/empty-legs/bookings/BookingFinancialPageSummary.vue'
import FinancialStatus from '../features/empty-legs/bookings/FinancialStatus.vue'
import { api } from '../lib/api'

vi.mock('../stores/auth', () => ({
  useAuthStore: () => ({ token: 'session', isAuthenticated: true }),
}))

const serverTime = '2026-12-11T20:00:00.000000Z'
const booking = (id, currency = 'MXN', financial = {}) => ({
  id,
  folio: `EL-${id}`,
  publication_id: 30,
  status: 'confirmed',
  quantity: 2,
  unit_price_minor: 10000,
  total_minor: 20000,
  deposit_percent: 50,
  deposit_minor: 10000,
  balance_minor: 10000,
  currency,
  held_at: serverTime,
  expires_at: serverTime,
  financial,
  passengers: [{ full_name: 'No debe aparecer este pasajero' }],
  empty_leg: {
    id: 13,
    provider_id: 8,
    aircraft: { model: 'Aeronave de prueba' },
    departure_at: serverTime,
    arrival_at: serverTime,
    origin_airport: { iata: 'TLC', timezone: 'UTC' },
    destination_airport: { iata: 'PVR', timezone: 'UTC' },
  },
})
const page = (rows, current = 1, total = rows.length, last = 1) => ({
  server_time: serverTime,
  bookings: { data: rows, current_page: current, total, last_page: last },
})
const mounted = []

async function open(path) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/admin/empty-legs/reservaciones/:bookingId?',
        name: 'admin-empty-leg-bookings',
        component: EmptyLegBookings,
      },
      {
        path: '/admin/empty-legs/finanzas',
        name: 'admin-empty-leg-finances',
        component: EmptyLegBookings,
      },
      {
        path: '/admin/empty-legs/publicaciones/:id?',
        name: 'admin-empty-legs',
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
    ],
  })
  await router.push(path)
  const wrapper = mount(EmptyLegBookings, {
    props: { admin: path.startsWith('/admin') },
    global: { plugins: [router] },
  })
  mounted.push(wrapper)
  await flushPromises()
  return { wrapper, router }
}

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  vi.restoreAllMocks()
})

describe('panel financiero Empty Legs Vue', () => {
  it('admin usa solo el endpoint paginado autorizado y los filtros backend permitidos', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue(
      page(
        [
          booking(61, 'MXN', {
            status: 'partially_paid',
            paid_minor: 5000,
            refunded_minor: 0,
            net_paid_minor: 5000,
            outstanding_minor: 15000,
          }),
        ],
        2,
        21,
        3,
      ),
    )
    const { wrapper } = await open(
      '/admin/empty-legs/finanzas?status=confirmed&provider_id=8&publication_id=30&created_from=2026-12-01&created_to=2026-12-11&page=2',
    )

    expect(get).toHaveBeenCalledExactlyOnceWith(
      '/admin/empty-leg-bookings',
      expect.objectContaining({
        query: {
          status: 'confirmed',
          provider_id: '8',
          publication_id: '30',
          created_from: '2026-12-01',
          created_to: '2026-12-11',
          page: 2,
        },
      }),
    )
    expect(wrapper.text()).toContain('Finanzas Empty Legs · Administración')
    expect(wrapper.text()).toContain('Resumen financiero de esta página')
    expect(wrapper.text()).toContain('Pago parcial')
    expect(wrapper.text()).toContain('Cobrado al cliente')
    expect(wrapper.text()).not.toContain('No debe aparecer este pasajero')
    expect(get.mock.calls.flat().join(' ')).not.toMatch(/payment-intents|\/payments|reconcile/)
  })

  it('proveedor consulta exclusivamente las reservaciones del Empty Leg de su ruta', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue(
      page([
        booking(62, 'USD', {
          status: 'paid',
          paid_minor: 20000,
          refunded_minor: 0,
          net_paid_minor: 20000,
          outstanding_minor: 0,
        }),
      ]),
    )
    const { wrapper } = await open('/operador/empty-legs/13/reservaciones')

    expect(get).toHaveBeenCalledExactlyOnceWith(
      '/operator/empty-legs/13/bookings',
      expect.objectContaining({ query: { page: 1 } }),
    )
    expect(wrapper.text()).toContain('Reservaciones Empty Legs')
    expect(wrapper.text()).toContain('USD')
    expect(wrapper.text()).toContain('Pagado')
  })

  it('explica HTTP 500 en la consulta administrativa y permite reintentar solo la lectura', async () => {
    const get = vi
      .spyOn(api, 'get')
      .mockRejectedValueOnce({ status: 500 })
      .mockResolvedValueOnce(page([]))
    const { wrapper } = await open('/admin/empty-legs/reservaciones')

    expect(wrapper.get('[role="alert"]').text()).toContain('error interno')
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(get).toHaveBeenCalledTimes(2)
    expect(get.mock.calls.every(([path]) => path === '/admin/empty-leg-bookings')).toBe(true)
  })

  it('distingue 404 de listado no desplegado y 404 de detalle fuera de alcance', async () => {
    const get = vi.spyOn(api, 'get').mockRejectedValue({ status: 404 })
    const listing = await open('/admin/empty-legs/reservaciones')
    expect(listing.wrapper.get('[role="alert"]').text()).toContain('endpoint de reservaciones')

    listing.wrapper.unmount()
    mounted.splice(mounted.indexOf(listing.wrapper), 1)
    const detail = await open('/admin/empty-legs/reservaciones/77')
    expect(detail.wrapper.get('[role="alert"]').text()).toContain('fuera del alcance')
    expect(get).toHaveBeenCalledTimes(2)
  })

  it('detalle distingue montos pactados y datos financieros del servidor', async () => {
    const get = vi.spyOn(api, 'get').mockResolvedValue({
      booking: booking(63, 'MXN', {
        status: 'refund_pending',
        paid_minor: 20000,
        refunded_minor: 5000,
        net_paid_minor: 15000,
        outstanding_minor: 0,
        balance_due_at: serverTime,
      }),
      server_time: serverTime,
    })
    const { wrapper } = await open('/admin/empty-legs/reservaciones/63')

    expect(get).toHaveBeenCalledExactlyOnceWith('/admin/empty-leg-bookings/63', expect.any(Object))
    expect(wrapper.text()).toContain('Total contratado')
    expect(wrapper.text()).toContain('Cobrado al cliente')
    expect(wrapper.text()).toContain('Devuelto')
    expect(wrapper.text()).toContain('Neto recibido')
    expect(wrapper.text()).toContain('Saldo efectivo pendiente')
    expect(wrapper.text()).toContain('Devolución pendiente')
    expect(wrapper.text()).toContain('no expone intentos de pago')
  })

  it('campos financieros ausentes se presentan como no disponibles, no como cero', async () => {
    vi.spyOn(api, 'get').mockResolvedValue({
      booking: booking(64, 'MXN', null),
      server_time: serverTime,
    })
    const { wrapper } = await open('/admin/empty-legs/reservaciones/64')

    expect(wrapper.text()).toContain('Información financiera no disponible')
    expect(wrapper.text()).toContain('No disponible')
    expect(wrapper.text()).not.toContain('$0.00')
    expect(wrapper.text().toLowerCase()).toContain('no se interpretan los campos ausentes')
  })

  it('resumen de página separa monedas y no calcula cifras globales', () => {
    const wrapper = mount(BookingFinancialPageSummary, {
      props: {
        page: {
          data: [
            booking(65, 'MXN', {
              paid_minor: 1000,
              refunded_minor: 0,
              net_paid_minor: 1000,
              outstanding_minor: 19000,
            }),
            booking(66, 'USD', {
              paid_minor: 2000,
              refunded_minor: 0,
              net_paid_minor: 2000,
              outstanding_minor: 18000,
            }),
          ],
        },
      },
    })
    mounted.push(wrapper)

    expect(wrapper.text()).toContain('MXN · 1 reservaciones')
    expect(wrapper.text()).toContain('USD · 1 reservaciones')
    expect(wrapper.text()).toContain('Importes limitados a las reservaciones visibles')
    expect(wrapper.text()).not.toContain('Total global')
  })

  it('presenta estados financieros conocidos y conserva los desconocidos de forma conservadora', () => {
    expect(mount(FinancialStatus, { props: { status: 'review_required' } }).text()).toContain(
      'Requiere revisión',
    )
    expect(mount(FinancialStatus, { props: { status: 'pending_future' } }).text()).toContain(
      'Estado financiero no reconocido',
    )
    expect(mount(FinancialStatus, { props: { status: null } }).text()).toContain(
      'Información financiera no disponible',
    )
  })
})
