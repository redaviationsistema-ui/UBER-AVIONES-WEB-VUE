/* @vitest-environment jsdom */

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import AdminEmptyLegs from '../features/admin/empty-legs/AdminEmptyLegs.vue'
import { api } from '../lib/api'

const root = '/admin/empty-legs/publicaciones'
const origin = { id: 1, icao: 'MMMX', name: 'Ciudad de México', timezone: 'America/Mexico_City' }
const destination = { id: 2, icao: 'MMUN', name: 'Cancún', timezone: 'America/Cancun' }

function leg(id, status = 'published', providerId = 20) {
  return {
    id,
    provider_id: providerId,
    aircraft: { id: providerId, model: 'Citation', capacity: 6 },
    origin_airport: origin,
    destination_airport: destination,
    departure_at: '2035-06-10T16:00:00Z',
    arrival_at: '2035-06-10T17:30:00Z',
    publication: {
      status,
      offered_seats: 3,
      price_per_seat_minor: 245000,
      currency: 'MXN',
      deposit_percent: 50,
      booking_deadline_at: '2020-06-10T16:00:00Z',
      published_at: '2020-06-09T16:00:00Z',
      cancelled_at: null,
      cancellation_reason: null,
    },
  }
}

function list(data, page = 1, total = data.length, last = 1) {
  return { success: true, empty_legs: { data, current_page: page, total, last_page: last } }
}

const wrappers = []
let get

async function open(path) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/admin/empty-legs/reservaciones/:bookingId?',
        name: 'admin-empty-leg-bookings',
        component: AdminEmptyLegs,
      },
      {
        path: '/admin/empty-legs/finanzas',
        name: 'admin-empty-leg-finances',
        component: AdminEmptyLegs,
      },
      {
        path: root + '/:id?',
        alias: '/admin/empty-legs',
        name: 'admin-empty-legs',
        component: AdminEmptyLegs,
      },
    ],
  })
  await router.push(path)
  const wrapper = mount(AdminEmptyLegs, { global: { plugins: [router] } })
  wrappers.push(wrapper)
  await flushPromises()
  return { router, wrapper }
}

beforeEach(() => {
  get = vi.spyOn(api, 'get')
})

afterEach(() => {
  for (const wrapper of wrappers.splice(0)) wrapper.unmount()
  vi.restoreAllMocks()
})

describe('Supervisión de Empty Legs', () => {
  it('muestra dos proveedores, estados reales, plazos vencidos y total del paginador', async () => {
    get.mockResolvedValue(
      list([leg(1), leg(2, 'paused', 31), leg(3, 'draft'), leg(4, 'cancelled')], 1, 41, 3),
    )
    const { wrapper } = await open('/admin/empty-legs')
    expect(get).toHaveBeenCalledExactlyOnceWith(
      '/admin/empty-legs',
      expect.objectContaining({ query: { page: 1 } }),
    )
    expect(wrapper.get('.ael-total').text()).toBe('41')
    expect(wrapper.get('.ael-indicators').text()).toContain('Proveedores2')
    expect(wrapper.get('.ael-indicators').text()).toContain('Plazos vencidos4')
    expect(wrapper.get('table').text()).toContain('Proveedor #20')
    expect(wrapper.get('table').text()).toContain('Proveedor #31')
    expect(wrapper.get('table').text()).toContain('PublicadoPlazo vencido')
    expect(wrapper.get('table').text()).toContain('Pausado')
    expect(wrapper.get('table').text()).toContain('Borrador')
    expect(wrapper.get('table').text()).toContain('Cancelado')
    expect(wrapper.get('table').text()).not.toContain('Cerrado')
    expect(wrapper.get('[role=region]').attributes('tabindex')).toBe('0')
    expect(wrapper.findAll('button:not([disabled])')).toHaveLength(0)
  })

  it('filtra la página actual sin consultas nuevas ni cambios en los totales', async () => {
    get.mockResolvedValue(list([leg(1), leg(2, 'paused', 31)], 1, 21, 2))
    const { wrapper } = await open(root)
    await wrapper.get('select[name=provider]').setValue('31')
    expect(wrapper.get('table').text()).not.toContain('Proveedor #20')
    expect(wrapper.get('table').text()).toContain('Proveedor #31')
    expect(wrapper.get('[role=status]').text()).toBe('1 de 2 publicaciones en esta página')
    expect(wrapper.get('.ael-total').text()).toBe('21')
    expect(get).toHaveBeenCalledTimes(1)
    await wrapper.get('button').trigger('click')
    expect(wrapper.findAll('tbody tr')).toHaveLength(2)
  })

  it('pagina en Laravel y mantiene la página como destino al volver del detalle', async () => {
    get.mockImplementation(async (path, { query } = {}) =>
      path.endsWith('/2') ? { empty_leg: leg(2) } : list([leg(query.page)], query.page, 21, 2),
    )
    const { router, wrapper } = await open(root)
    await router.push(wrapper.get('.ael-pagination a').attributes('href'))
    await flushPromises()
    expect(get).toHaveBeenLastCalledWith(
      '/admin/empty-legs',
      expect.objectContaining({ query: { page: 2 } }),
    )
    await router.push(wrapper.get('tbody a').attributes('href'))
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe(root + '/2?page=2')
    expect(wrapper.find('.ael-header a[href*="page=2"]').attributes('href')).toBe(root + '?page=2')
  })

  it('carga directamente el detalle, convierte precios y calcula duración y estimaciones', async () => {
    const record = leg(2, 'cancelled')
    record.publication.cancelled_at = '2035-06-09T16:00:00Z'
    record.publication.cancellation_reason = 'Cambio operativo.'
    get.mockImplementation((path) => path === '/admin/empty-leg-completions'
      ? Promise.resolve({ completions: { data: [], current_page: 1, last_page: 1 } })
      : Promise.resolve({ empty_leg: record }))
    const { wrapper } = await open(root + '/2')
    expect(get).toHaveBeenCalledWith(
      '/admin/empty-legs/2',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    )
    expect(get.mock.calls.filter(([path]) => path === '/admin/empty-legs/2')).toHaveLength(1)
    expect(wrapper.text()).toContain('2,450.00 MXN')
    expect(wrapper.text()).toContain('1,225.00 MXN')
    expect(wrapper.text()).toContain('7,350.00 MXN')
    expect(wrapper.text()).toContain('1 h 30 min')
    expect(wrapper.text()).toContain('10:00 a.m. · America/Mexico_City')
    expect(wrapper.text()).toContain('12:30 p.m. · America/Cancun')
    expect(wrapper.text()).toContain('Cambio operativo.')
    expect(wrapper.findAll('button:not([disabled])')).toHaveLength(0)
  })

  it('tolera relaciones ausentes, fechas inválidas y publicación parcial', async () => {
    get.mockResolvedValue({
      empty_leg: {
        id: 2,
        aircraft: null,
        provider_id: null,
        origin_airport: null,
        destination_airport: null,
        departure_at: '2035-06-10T16:00:00Z',
        arrival_at: 'dato inválido',
        publication: null,
      },
    })
    const { wrapper } = await open(root + '/2')
    expect(wrapper.text()).toContain('Sin estado disponible')
    expect(wrapper.text()).toContain('4:00 p.m. · UTC')
    expect(wrapper.text()).toContain('UTC')
    expect(wrapper.text()).not.toMatch(/NaN|undefined/)
  })

  it('muestra estado vacío y rechaza identificadores inválidos antes de consultar', async () => {
    get.mockResolvedValue(list([]))
    const { router, wrapper } = await open(root)
    expect(wrapper.text()).toContain('No hay publicaciones en esta página.')
    await router.push(root + '/invalido')
    await flushPromises()
    expect(wrapper.get('[role=alert]').text()).toContain('no es válido')
    expect(get).toHaveBeenCalledTimes(1)
  })

  it.each([
    [401, 'Tu sesión terminó'],
    [403, 'no tiene acceso administrativo'],
    [404, 'No se encontró'],
    [422, 'rechazó los parámetros'],
    [500, 'El servidor no pudo'],
    [0, 'No se pudo conectar'],
  ])('maneja HTTP %s y reintenta mediante GET', async (status, message) => {
    get
      .mockRejectedValueOnce(Object.assign(new Error('error'), { status }))
      .mockResolvedValueOnce({ empty_leg: leg(2) })
    const { wrapper } = await open(root + '/2')
    expect(wrapper.get('[role=alert]').text()).toContain(message)
    await wrapper.get('button').trigger('click')
    await flushPromises()
    expect(wrapper.get('h1').text()).toBe('Empty Leg #2')
    expect(get.mock.calls.filter(([path]) => path === '/admin/empty-legs/2')).toHaveLength(2)
  })
})
