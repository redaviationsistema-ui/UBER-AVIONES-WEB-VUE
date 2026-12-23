/* @vitest-environment jsdom */

import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import EmptyLegPortal from '../features/operator/empty-legs/EmptyLegPortal.vue'
import { emptyLegApi } from '../features/operator/empty-legs/emptyLegApi'
import {
  fromMinor,
  toMinor,
  toUtc,
  toWallTime,
} from '../features/operator/empty-legs/emptyLegFields'
import { searchCatalogAirports } from '../lib/airportSearch'

vi.mock('../lib/airportSearch', () => ({ searchCatalogAirports: vi.fn() }))

const origin = { id: 10, icao: 'MMMX', name: 'México', timezone: 'America/Mexico_City' }
const destination = { id: 20, icao: 'MMUN', name: 'Cancún', timezone: 'America/Cancun' }
const aircraft = {
  id: 34,
  manufacturer: 'Cessna',
  model: 'Citation',
  registration: 'XA-XXX',
  capacity: 6,
  images: [{ image_url: 'https://example.test/live-aircraft.jpg', is_main: true, visible_to_client: true }],
}

const testInventoryPayload = (overrides = {}) => ({
  provider_id: 77,
  provider_authorized_scope: 'test',
  provider_authorized_scopes: ['test'],
  source_aircraft_available: true,
  source_aircraft_status: 'available',
  source_aircraft_count: 1,
  feature_enabled: true,
  traceability_schema_available: true,
  generator_schema_available: true,
  generator_available: true,
  test_reference_aircraft_ids: [345],
  generation_unavailable_reasons: [],
  source_aircraft: [{
    id: 345,
    manufacturer: 'Gulfstream',
    model: 'G280',
    registration: 'XA-G280',
    category: 'Midsize Jet',
    capacity: 8,
    range_km: 5000,
    speed_kmh: 850,
    test_reference_eligible: true,
    images: [{ kind: 'gallery', title: 'Cabina', image_url: 'https://example.test/aircraft.jpg', is_main: true }],
    publication_eligibility: { state: 'preflight', aircraft_preflight_eligible: true, reason_codes: [], final_route_and_schedule_validation_required: true },
    test_representation: { id: 456, manufacturer: 'Gulfstream', model: 'G280', category: 'Midsize Jet', capacity: 8, is_test: true },
  }],
  financial_environment: {
    stripe_mode: 'test',
    product_configuration: { product: 'empty_legs', bookings_enabled: true, payments_enabled: true, mode_payments_enabled: true },
    credentials_compatible: true,
    webhook_configured: true,
    connectivity_verified: false,
    payments_available: true,
    unavailable_reasons: [],
  },
  unavailable_reasons: [],
  ...overrides,
})
const providerCapabilities = (allowedScopes = ['live']) => ({
  allowed_scopes: allowedScopes,
  commercial: { status: allowedScopes.includes('live') ? 'approved' : 'pending', approved: allowedScopes.includes('live') },
  test: { authorized: allowedScopes.includes('test'), generator_enabled: true, generator_available: allowedScopes.includes('test') },
  scope_selection_required: allowedScopes.length > 1,
  unavailable_reasons: { live: allowedScopes.includes('live') ? [] : ['provider_commercial_approval_required'], test: allowedScopes.includes('test') ? [] : ['empty_leg_test_provider_not_authorized'] },
})

const entry = (status = 'draft') => ({
  id: 1,
  aircraft,
  origin_airport: origin,
  destination_airport: destination,
  departure_at: '2070-06-10T16:00:00Z',
  arrival_at: '2070-06-10T17:30:00Z',
  publication: {
    status: status === 'deleted' ? 'draft' : status,
    display_status: status,
    archived_at: status === 'archived' ? '2070-01-01T00:00:00Z' : null,
    allowed_actions:
      {
        draft: ['edit', 'publish', 'cancel', 'delete', 'force_delete'],
        published: ['pause', 'cancel'],
        paused: ['edit', 'publish', 'cancel'],
        cancelled: ['archive', 'force_delete'],
        archived: ['restore', 'force_delete'],
        deleted: ['force_delete'],
      }[status] || [],
    offered_seats: 3,
    price_per_seat_minor: 245000,
    currency: 'MXN',
    deposit_percent: 50,
    booking_deadline_at: '2070-06-10T14:00:00Z',
  },
})
const page = (data = []) => ({ data, total: data.length, current_page: 1, last_page: 1 })
let wrapper

async function open(path) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/operador/empty-legs/:id/reservaciones/:bookingId?',
        name: 'operator-empty-leg-bookings',
        component: EmptyLegPortal,
      },
      {
        path: '/operador/empty-legs/:id/finanzas',
        name: 'operator-empty-leg-finances',
        component: EmptyLegPortal,
      },
      {
        path: '/operador/empty-legs/:id?/:mode(editar)?',
        name: 'operator-empty-legs',
        component: EmptyLegPortal,
      },
    ],
  })
  await router.push(path)
  wrapper = mount(EmptyLegPortal, { global: { plugins: [router] } })
  await flushPromises()
  return router
}

function button(label) {
  return wrapper.findAll('button').find((item) => item.text() === label)
}

async function submit(label) {
  const matches = wrapper.findAll('button').filter((item) => item.text() === label)
  const submitter = (matches.find((item) => item.element.closest('dialog')) || matches[0]).element
  const form = submitter.closest('form')
  form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter }))
  await flushPromises()
}

async function chooseAirport(index, airport) {
  searchCatalogAirports.mockResolvedValueOnce([{ ...airport, timezone: undefined }])
  await wrapper.findAll('input[autocomplete="off"]')[index].setValue(airport.icao)
  await vi.waitFor(() => expect(wrapper.find('.airport-results button').exists()).toBe(true))
  await wrapper.get('.airport-results button').trigger('click')
}

async function fillCreation() {
  await wrapper.get('select[name="aircraft_id"]').setValue('34')
  await chooseAirport(0, origin)
  await chooseAirport(1, destination)
  await wrapper.get('[name=departure_at]').setValue('2070-06-10T10:00:00')
  await wrapper.get('[name=arrival_at]').setValue('2070-06-10T12:30:00')
  await wrapper.get('[name=booking_deadline_at]').setValue('2070-06-10T08:00:00')
  await wrapper.get('[name=price_per_seat_minor]').setValue('2,450.00')
  await wrapper.get('[name=offered_seats]').setValue(3)
}

beforeEach(() => {
  vi.spyOn(emptyLegApi, 'list').mockResolvedValue(page())
  vi.spyOn(emptyLegApi, 'detail').mockResolvedValue(entry())
  vi.spyOn(emptyLegApi, 'fleet').mockResolvedValue([aircraft])
  vi.spyOn(emptyLegApi, 'providerCapabilities').mockResolvedValue(providerCapabilities())
  vi.spyOn(emptyLegApi, 'testInventory').mockRejectedValue(Object.assign(new Error('not a TEST provider'), { status: 403 }))
  vi.spyOn(emptyLegApi, 'aircraftStatus').mockResolvedValue({ approved: true })
  vi.spyOn(emptyLegApi, 'financialEnvironment').mockResolvedValue({ financial_environment: {
    aircraft_id: 34, aircraft_scope: 'live', provider_authorized_scope: 'live',
    provider_test_authorized: false, scope_compatible: true, stripe_mode: 'live',
    product_configuration: { bookings_enabled: true, payments_enabled: true, mode_payments_enabled: true },
    publication_eligibility: { aircraft_preflight_eligible: true, reason_codes: [], final_route_and_schedule_validation_required: true },
    payments_available: true, stripe: { credentials_compatible: true, webhook_configured: true, connectivity_verified: false }, unavailable_reasons: [],
  } })
  vi.spyOn(emptyLegApi, 'airportZones').mockResolvedValue(
    new Map([
      [10, origin.timezone],
      [20, destination.timezone],
    ]),
  )
  vi.spyOn(emptyLegApi, 'timezones').mockResolvedValue([
    'America/Mexico_City',
    'America/Cancun',
    'Europe/Madrid',
  ])
  vi.spyOn(emptyLegApi, 'save').mockResolvedValue(entry())
  vi.spyOn(emptyLegApi, 'transition').mockResolvedValue(entry('published'))
  vi.spyOn(emptyLegApi, 'archive').mockResolvedValue(entry('archived'))
  vi.spyOn(emptyLegApi, 'restore').mockResolvedValue(entry('cancelled'))
  vi.spyOn(emptyLegApi, 'deleteDraft').mockResolvedValue({ deleted: true })
  vi.spyOn(emptyLegApi, 'permanentlyDelete').mockResolvedValue({ deleted: true, id: 1 })
})

afterEach(() => {
  vi.useRealTimers()
  wrapper?.unmount()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

describe('Empty Legs del proveedor', () => {
  it('muestra un listado paginado con conteos de la página y acciones del estado', async () => {
    emptyLegApi.list.mockResolvedValue({
      ...page([entry('paused')]),
      current_page: 2,
      last_page: 3,
      total: 41,
    })
    await open('/operador/empty-legs?page=2')
    expect(emptyLegApi.list).toHaveBeenCalledWith(2, 'all')
    expect(wrapper.text()).toContain('1 en esta página')
    expect(wrapper.text()).toContain('Pausado 1')
    expect(wrapper.text()).toContain('Página 2 de 3')
    expect(wrapper.get('[role=region]').attributes('tabindex')).toBe('0')
    expect(button('Reanudar')).toBeTruthy()
    expect(button('Pausar')).toBeUndefined()
    expect(wrapper.text()).not.toContain('41')
  })

  it('muestra el estado vacío', async () => {
    await open('/operador/empty-legs')
    expect(wrapper.text()).toContain('Todavía no tienes vuelos en esta categoría.')
  })

  it('consulta los filtros en servidor y solo muestra las acciones autorizadas por Laravel', async () => {
    emptyLegApi.list.mockResolvedValue(page([entry('cancelled')]))
    const router = await open('/operador/empty-legs')
    expect(button('Archivar')).toBeTruthy()
    expect(button('Eliminar borrador')).toBeUndefined()
    await wrapper.get('select[aria-label="Filtrar Empty Legs por estado"]').setValue('archived')
    await flushPromises()
    expect(router.currentRoute.value.query.status).toBe('archived')
    expect(emptyLegApi.list).toHaveBeenLastCalledWith(1, 'archived')
  })

  it('confirma el archivado con la explicación de conservación y actualiza el listado', async () => {
    emptyLegApi.list
      .mockResolvedValueOnce(page([entry('cancelled')]))
      .mockResolvedValueOnce(page([]))
    await open('/operador/empty-legs')
    const dialog = wrapper.get('dialog[aria-labelledby="el-archive-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Archivar').trigger('click')
    expect(dialog.showModal).toHaveBeenCalled()
    expect(wrapper.text()).toContain(
      'Su historial de reservaciones y movimientos financieros permanecerá disponible.',
    )
    expect(button('Confirmar archivado')).toBeTruthy()
    await submit('Confirmar archivado')
    expect(emptyLegApi.archive).toHaveBeenCalledWith(1)
    expect(emptyLegApi.list).toHaveBeenCalledTimes(2)
    expect(wrapper.text()).toContain('Todavía no tienes vuelos en esta categoría.')
  })

  it('elimina lógicamente un borrador solo después de confirmar', async () => {
    emptyLegApi.list.mockResolvedValueOnce(page([entry('draft')])).mockResolvedValueOnce(page([]))
    await open('/operador/empty-legs')
    const dialog = wrapper.get('dialog[aria-labelledby="el-archive-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Eliminar borrador').trigger('click')
    expect(dialog.showModal).toHaveBeenCalled()
    expect(wrapper.text()).toContain(
      'El registro permanecerá conservado en el historial administrativo.',
    )
    await submit('Confirmar eliminación lógica')
    expect(emptyLegApi.deleteDraft).toHaveBeenCalledWith(1)
    expect(emptyLegApi.list).toHaveBeenCalledTimes(2)
  })

  it('restaura desde el filtro Archivados sin volver a publicar', async () => {
    const archived = {
      ...entry('cancelled'),
      publication: {
        ...entry('cancelled').publication,
        display_status: 'archived',
        archived_at: '2070-01-01T00:00:00Z',
        allowed_actions: ['restore'],
      },
    }
    emptyLegApi.list
      .mockResolvedValueOnce(page([archived]))
      .mockResolvedValueOnce(page([entry('cancelled')]))
    const router = await open('/operador/empty-legs?status=archived')
    await button('Restaurar').trigger('click')
    await flushPromises()
    expect(emptyLegApi.restore).toHaveBeenCalledWith(1)
    expect(router.currentRoute.value.query.status).toBeUndefined()
    expect(emptyLegApi.transition).not.toHaveBeenCalled()
  })

  it('mantiene visible y deshabilitada la eliminación archivada cuando Laravel informa el bloqueo', async () => {
    const archivedBlocked = {
      ...entry('archived'),
      publication: {
        ...entry('archived').publication,
        allowed_actions: ['restore'],
        blocked_actions: {
          force_delete: 'Este vuelo tiene reservaciones asociadas y no puede eliminarse.',
        },
      },
    }
    emptyLegApi.list.mockResolvedValue(page([archivedBlocked]))
    await open('/operador/empty-legs?status=archived')
    const remove = button('Eliminar definitivamente')
    expect(remove).toBeTruthy()
    expect(remove.element.disabled).toBe(true)
    expect(wrapper.text()).toContain(
      'Este vuelo tiene reservaciones asociadas y no puede eliminarse.',
    )
    expect(emptyLegApi.permanentlyDelete).not.toHaveBeenCalled()
  })

  it('refresca acciones archivadas un número limitado de veces y aplica la autorización nueva de Laravel', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const blocked = {
      ...entry('archived'),
      publication: {
        ...entry('archived').publication,
        allowed_actions: ['restore'],
        blocked_actions: { force_delete: 'El Empty Leg tiene eventos operativos pendientes.' },
      },
    }
    const eligible = {
      ...entry('archived'),
      publication: {
        ...entry('archived').publication,
        allowed_actions: ['restore', 'force_delete'],
      },
    }
    emptyLegApi.list.mockResolvedValueOnce(page([blocked])).mockResolvedValue(page([eligible]))
    await open('/operador/empty-legs?status=archived')
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    expect(button('Eliminar definitivamente').element.disabled).toBe(true)

    await vi.advanceTimersByTimeAsync(20_000)
    await flushPromises()
    expect(emptyLegApi.list).toHaveBeenCalledTimes(2)
    expect(button('Eliminar definitivamente').element.disabled).toBe(false)
    expect(wrapper.text()).not.toContain('El Empty Leg tiene eventos operativos pendientes.')

    await vi.advanceTimersByTimeAsync(80_000)
    await flushPromises()
    expect(emptyLegApi.list).toHaveBeenCalledTimes(4)
    vi.useRealTimers()
  })

  it('exige confirmación escrita y retira el borrador solo después de la respuesta exitosa de Laravel', async () => {
    emptyLegApi.list.mockResolvedValueOnce(page([entry('draft')])).mockResolvedValueOnce(page([]))
    const router = await open('/operador/empty-legs')
    const dialog = wrapper.get('dialog[aria-labelledby="el-permanent-delete-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()

    await button('Eliminar definitivamente').trigger('click')
    expect(dialog.showModal).toHaveBeenCalled()
    expect(wrapper.text()).toContain('MMMX → MMUN')
    expect(wrapper.text()).toContain('Citation · XA-XXX')
    expect(wrapper.text()).toContain('#1')
    expect(wrapper.text()).toContain('10 jun 2070')
    expect(wrapper.text()).toContain('no podrás recuperarlo ni restaurarlo')
    expect(
      wrapper.get('dialog[aria-labelledby="el-permanent-delete-title"] button[type="submit"]')
        .element.disabled,
    ).toBe(true)
    await wrapper.get('input[name="confirmation"]').setValue('eliminar')
    expect(
      wrapper.get('dialog[aria-labelledby="el-permanent-delete-title"] button[type="submit"]')
        .element.disabled,
    ).toBe(true)
    expect(emptyLegApi.permanentlyDelete).not.toHaveBeenCalled()

    await wrapper.get('input[name="confirmation"]').setValue('ELIMINAR')
    let resolveDelete
    emptyLegApi.permanentlyDelete.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveDelete = resolve
      }),
    )
    const pending = submit('Eliminar definitivamente')
    await flushPromises()
    expect(emptyLegApi.permanentlyDelete).toHaveBeenCalledExactlyOnceWith(1, 'ELIMINAR')
    expect(wrapper.find('tbody tr').exists()).toBe(true)
    resolveDelete({ deleted: true, id: 1 })
    await pending
    await vi.waitFor(() => expect(emptyLegApi.list).toHaveBeenCalledTimes(2))
    expect(wrapper.text()).toContain('Vuelo #1 eliminado definitivamente.')
    expect(wrapper.find('tbody tr').exists()).toBe(false)
    expect(router.currentRoute.value.path).toBe('/operador/empty-legs')
  })

  it('conserva el registro visible y muestra el rechazo real del servidor', async () => {
    emptyLegApi.list.mockResolvedValue(page([entry('cancelled')]))
    await open('/operador/empty-legs?status=cancelled')
    const dialog = wrapper.get('dialog[aria-labelledby="el-permanent-delete-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Eliminar definitivamente').trigger('click')
    await wrapper.get('input[name="confirmation"]').setValue('ELIMINAR')
    emptyLegApi.permanentlyDelete.mockRejectedValueOnce(
      Object.assign(new Error('El Empty Leg conserva reservaciones históricas.'), { status: 409 }),
    )
    await submit('Eliminar definitivamente')
    expect(wrapper.find('tbody tr').exists()).toBe(true)
    expect(wrapper.get('[role="alert"]').text()).toContain(
      'El Empty Leg conserva reservaciones históricas.',
    )
    expect(emptyLegApi.list).toHaveBeenCalledTimes(1)
  })

  it.each(['published', 'cancelled', 'archived'])(
    'presenta el inventario y las acciones según la publicación %s',
    async (status) => {
      const item = entry(status)
      Object.assign(item.publication, {
        allowed_actions: status === 'archived' ? ['restore'] : [],
        held_seats: 0,
        confirmed_seats: 1,
        available_seats: 2,
      })
      emptyLegApi.detail.mockResolvedValue(item)
      await open('/operador/empty-legs/1')

      expect(wrapper.findAll('.el-flight-route strong').map((airport) => airport.text())).toEqual([
        'MMMX',
        'MMUN',
      ])
      expect(wrapper.get('.el-flight-route').text()).toMatch(/GMT.*GMT/)
      expect(wrapper.get('.el-flight-history').element.open).toBe(false)
      expect(wrapper.get('.el-more-actions').element.open).toBe(false)
      expect(wrapper.get('.el-flight-detail > .el-actions').text()).toContain(
        'ReservacionesFinanzasOperaciones',
      )
      expect(button('Eliminar definitivamente')).toBeUndefined()
      expect(wrapper.find('.el-delete-note').exists()).toBe(status === 'archived')

      const inventory = wrapper.get('.booking-inventory')
      expect(inventory.get('[data-seats="confirmed_seats"] dd').text()).toBe('1')
      expect(inventory.text()).toContain(status === 'published' ? 'Disponibles' : 'Fuera de venta')
      expect(inventory.text()).not.toContain(
        status === 'published' ? 'Fuera de venta' : 'Disponibles',
      )
      expect(Boolean(button('Restaurar'))).toBe(status === 'archived')
    },
  )

  it('ofrece eliminación definitiva desde el detalle y desde borradores eliminados', async () => {
    emptyLegApi.detail.mockResolvedValue(entry('archived'))
    const router = await open('/operador/empty-legs/1')
    const menu = wrapper.get('.el-more-actions')
    expect(menu.element.open).toBe(false)
    menu.element.open = true
    const dialog = wrapper.get('dialog[aria-labelledby="el-permanent-delete-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Eliminar definitivamente').trigger('click')
    expect(menu.element.open).toBe(false)
    expect(dialog.showModal).toHaveBeenCalledOnce()
    await wrapper.get('input[name="confirmation"]').setValue('ELIMINAR')
    await submit('Eliminar definitivamente')
    expect(emptyLegApi.permanentlyDelete).toHaveBeenCalledWith(1, 'ELIMINAR')
    expect(router.currentRoute.value.path).toBe('/operador/empty-legs')

    emptyLegApi.list.mockResolvedValue(page([entry('deleted')]))
    const deletedRouter = await open('/operador/empty-legs?status=deleted')
    expect(emptyLegApi.list).toHaveBeenLastCalledWith(1, 'deleted')
    expect(button('Eliminar definitivamente')).toBeTruthy()
    expect(deletedRouter.currentRoute.value.query.status).toBe('deleted')
  })

  it('registra un borrador con aeronave propia, IDs canónicos e instantes UTC', async () => {
    const router = await open('/operador/empty-legs/nuevo')
    expect(wrapper.get('select[name="aircraft_id"]').text()).toContain('XA-XXX')
    await wrapper.get('select[name=aircraft_id]').setValue('34')
    await vi.waitFor(() => expect(emptyLegApi.financialEnvironment).toHaveBeenCalledWith(34))
    expect(wrapper.get('.el-financial-environment').text()).toContain('Publicación comercial — Stripe LIVE')
    expect(wrapper.get('.el-financial-environment').text()).toContain('Conectividad con Stripe')
    expect(wrapper.get('.el-financial-environment').text()).toContain('no garantiza aprobación definitiva')
    expect(wrapper.get('input[name=deposit_percent]').element.value).toBe('50')
    await fillCreation()
    expect(wrapper.text()).toContain('1 h 30 min')
    expect(wrapper.get('.el-commercial-summary').text()).toContain('1,225.00 MXN')
    expect(wrapper.get('.el-commercial-summary').text()).toContain('7,350.00 MXN')
    expect(wrapper.get('.el-commercial-summary').text()).toContain('3,675.00 MXN')
    await submit('Guardar borrador')
    expect(emptyLegApi.save).toHaveBeenCalledWith(
      {
        aircraft_id: 34,
        origin_airport_id: 10,
        destination_airport_id: 20,
        origin_timezone: 'America/Mexico_City',
        destination_timezone: 'America/Cancun',
        departure_at: '2070-06-10T16:00:00.000Z',
        arrival_at: '2070-06-10T17:30:00.000Z',
        booking_deadline_at: '2070-06-10T14:00:00.000Z',
        offered_seats: 3,
        price_per_seat_minor: 245000,
        currency: 'MXN',
        deposit_percent: 50,
      },
      undefined,
    )
    expect(emptyLegApi.transition).not.toHaveBeenCalled()
    expect(router.currentRoute.value.path).toBe('/operador/empty-legs/1')
  })


  it.each([
    ['test', 'Publicación de prueba — Stripe TEST'],
    ['live', 'Publicación comercial — Stripe LIVE'],
  ])('muestra únicamente el modo confirmado %s por Laravel', async (mode, title) => {
    emptyLegApi.providerCapabilities.mockResolvedValueOnce(providerCapabilities([mode]))
    if (mode === 'test') emptyLegApi.testInventory.mockResolvedValueOnce(testInventoryPayload())
    emptyLegApi.financialEnvironment.mockResolvedValueOnce({ financial_environment: {
      aircraft_id: 34, aircraft_scope: mode, provider_authorized_scope: mode,
      provider_test_authorized: mode === 'test', scope_compatible: true, stripe_mode: mode,
      product_configuration: { bookings_enabled: true, payments_enabled: true, mode_payments_enabled: true },
      publication_eligibility: { aircraft_preflight_eligible: true, reason_codes: [], final_route_and_schedule_validation_required: true },
      payments_available: mode === 'test', stripe: { credentials_compatible: true, webhook_configured: true, connectivity_verified: false }, unavailable_reasons: [],
    } })
    await open('/operador/empty-legs/nuevo')
    if (mode === 'test') {
      expect(wrapper.text()).toContain(title)
      expect(wrapper.find('select[name=aircraft_id]').exists()).toBe(false)
    } else {
      await wrapper.get('select[name=aircraft_id]').setValue('34')
      await vi.waitFor(() => expect(wrapper.text()).toContain(title))
      expect(wrapper.find('select[name=aircraft_reference_id]').exists()).toBe(false)
      expect(wrapper.get('.el-aircraft-selection-image').attributes('src')).toBe('https://example.test/live-aircraft.jpg')
    }
  })

  it('permite elegir TEST o LIVE solo cuando Laravel devuelve autorización dual', async () => {
    emptyLegApi.providerCapabilities.mockResolvedValueOnce(providerCapabilities(['live', 'test']))
    emptyLegApi.testInventory.mockResolvedValueOnce(testInventoryPayload())
    await open('/operador/empty-legs/nuevo')
    const scope = wrapper.get('select[name=publication_scope]')
    expect(scope.findAll('option').map((item) => item.element.value)).toEqual(['', 'live', 'test'])
    await scope.setValue('test')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Publicación de prueba — Stripe TEST'))
    expect(wrapper.find('select[name=aircraft_id]').exists()).toBe(false)
    await scope.setValue('live')
    await wrapper.get('select[name=aircraft_id]').setValue('34')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Publicación comercial — Stripe LIVE'))
  })

  it('ignora la respuesta antigua al cambiar rápidamente de aeronave', async () => {
    const second = { ...aircraft, id: 35, registration: 'XA-YYY' }
    emptyLegApi.fleet.mockResolvedValueOnce([aircraft, second])
    let resolveFirst
    emptyLegApi.financialEnvironment.mockReturnValueOnce(new Promise((resolve) => { resolveFirst = resolve }))
      .mockResolvedValueOnce({ financial_environment: { aircraft_id: 35, aircraft_scope: 'live', provider_authorized_scope: 'live', scope_compatible: true, stripe_mode: 'live', product_configuration: {}, publication_eligibility: {}, payments_available: true, stripe: {}, unavailable_reasons: [] } })
    await open('/operador/empty-legs/nuevo')
    const select = wrapper.get('select[name="aircraft_id"]')
    await select.setValue('34')
    await select.setValue('35')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Publicación comercial — Stripe LIVE'))
    resolveFirst({ financial_environment: { aircraft_id: 34, aircraft_scope: 'live', provider_authorized_scope: 'live', scope_compatible: false, stripe_mode: null, product_configuration: {}, publication_eligibility: {}, payments_available: false, stripe: {}, unavailable_reasons: ['provider_commercial_approval_required'] } })
    await flushPromises()
    expect(wrapper.text()).toContain('Publicación comercial — Stripe LIVE')
    expect(wrapper.text()).not.toContain('provider_commercial_approval_required')
  })

  it.each([401, 403, 404, 503])('muestra error de consulta para HTTP %s con reintento', async (status) => {
    emptyLegApi.financialEnvironment.mockRejectedValueOnce(Object.assign(new Error('failed'), { status }))
    await open('/operador/empty-legs/nuevo')
    await wrapper.get('select[name=aircraft_id]').setValue('34')
    await vi.waitFor(() => expect(wrapper.get('.el-financial-environment').text()).toContain('Error de consulta'))
    expect(wrapper.get('.el-financial-environment').text()).toContain(status === 503 ? 'temporalmente' : status === 404 ? 'no encontró' : status === 403 ? 'rechazó el acceso' : 'sesión no está autorizada')
    expect(wrapper.find('button').exists()).toBe(true)
  })

  it('distingue ámbito incompatible, pagos indisponibles y preflight no elegible', async () => {
    emptyLegApi.financialEnvironment.mockResolvedValueOnce({ financial_environment: {
      aircraft_id: 34, aircraft_scope: 'live', provider_authorized_scope: 'test', provider_test_authorized: true,
      scope_compatible: false, stripe_mode: 'live', product_configuration: { bookings_enabled: true, payments_enabled: true, mode_payments_enabled: true },
      publication_eligibility: { aircraft_preflight_eligible: false, reason_codes: ['scope_mismatch'], final_route_and_schedule_validation_required: true },
      payments_available: false, stripe: { credentials_compatible: false, webhook_configured: false, connectivity_verified: false }, unavailable_reasons: ['stripe_webhook_secret_required'],
    } })
    await open('/operador/empty-legs/nuevo')
    await wrapper.get('select[name=aircraft_id]').setValue('34')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Ámbito incompatible'))
    expect(wrapper.text()).toContain('Pagos no disponibles')
    expect(wrapper.text()).toContain('No elegible')
    expect(wrapper.text()).toContain('stripe_webhook_secret_required')
    expect(wrapper.find('select[name="aircraft_id"]').exists()).toBe(true)
  })


  it('carga inventario y referencias TEST reales sin aeronave previa y publica con idempotencia', async () => {
    emptyLegApi.providerCapabilities.mockResolvedValueOnce(providerCapabilities(['test']))
    emptyLegApi.testInventory.mockResolvedValueOnce(testInventoryPayload({
      financial_environment: {
        stripe_mode: 'test', payments_enabled: true, mode_payments_enabled: false,
        credentials_compatible: true, webhook_configured: false, connectivity_verified: false,
        payments_available: false, unavailable_reasons: ['empty_legs_test_payments_disabled'],
      },
    }))
    const router = await open('/operador/empty-legs/nuevo')
    expect(emptyLegApi.testInventory).toHaveBeenCalledOnce()
    expect(emptyLegApi.fleet).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Gulfstream G280')
    expect(wrapper.text()).toContain('Publicación de prueba — Stripe TEST')
    expect(wrapper.text()).toContain('Pagos no disponibles')
    expect(wrapper.find('select[name=aircraft_id]').exists()).toBe(false)
    expect(wrapper.text()).toContain('Guardar y publicar TEST')

    await wrapper.get('[name=aircraft_reference_id]').setValue('345')
    expect(wrapper.text()).toContain('Representación TEST reutilizable#456')
    await chooseAirport(0, origin)
    await chooseAirport(1, destination)
    await wrapper.get('[name=departure_at]').setValue('2070-06-10T10:00:00')
    await wrapper.get('[name=arrival_at]').setValue('2070-06-10T12:30:00')
    await wrapper.get('[name=booking_deadline_at]').setValue('2070-06-10T08:00:00')
    await wrapper.get('[name=price_per_seat_minor]').setValue('2,450.00')
    await wrapper.get('[name=offered_seats]').setValue(3)
    await submit('Guardar y publicar TEST')
    const [fields, id, options] = emptyLegApi.save.mock.calls.at(-1)
    expect(id).toBeUndefined()
    expect(fields).toMatchObject({ aircraft_reference_id: 345, offered_seats: 3, price_per_seat_minor: 245000 })
    expect(fields).not.toHaveProperty('aircraft_id')
    expect(options.headers['Idempotency-Key']).toMatch(/^empty-leg-|^[0-9a-f-]{36}$/i)
    expect(emptyLegApi.transition).toHaveBeenCalledWith(1, 'publish')
    expect(router.currentRoute.value.path).toBe('/operador/empty-legs/1')
  })

  it('deshabilita generación TEST cuando Laravel informa feature flag apagada', async () => {
    emptyLegApi.providerCapabilities.mockResolvedValueOnce(providerCapabilities(['test']))
    emptyLegApi.testInventory.mockResolvedValueOnce(testInventoryPayload({
      feature_enabled: false,
      generator_available: false,
      generation_unavailable_reasons: ['empty_leg_test_auto_inventory_disabled'],
      unavailable_reasons: ['empty_leg_test_auto_inventory_disabled'],
    }))
    await open('/operador/empty-legs/nuevo')
    expect(wrapper.text()).toContain('empty_leg_test_auto_inventory_disabled')
    expect(button('Guardar borrador TEST').element.disabled).toBe(true)
    expect(button('Guardar y publicar TEST').element.disabled).toBe(true)
    expect(emptyLegApi.save).not.toHaveBeenCalled()
  })

  it('mantiene la flota visible y separa el aviso de generación cuando falta trazabilidad', async () => {
    emptyLegApi.providerCapabilities.mockResolvedValueOnce(providerCapabilities(['test']))
    emptyLegApi.testInventory.mockResolvedValueOnce(testInventoryPayload({
      generator_available: false,
      traceability_schema_available: false,
      generator_schema_available: false,
      generation_unavailable_reasons: ['empty_leg_test_schema_unavailable'],
      unavailable_reasons: ['empty_leg_test_schema_unavailable'],
    }))
    await open('/operador/empty-legs/nuevo')
    const aircraftSelect = wrapper.get('[name=aircraft_reference_id]')
    expect(aircraftSelect.exists()).toBe(true)
    expect(aircraftSelect.text()).toContain('XA-G280')
    await aircraftSelect.setValue('345')
    expect(wrapper.get('.el-aircraft-selection-image').attributes('src')).toBe('https://example.test/aircraft.jpg')
    expect(wrapper.text()).toContain('Puedes consultar las aeronaves de tu flota.')
    expect(wrapper.text()).toContain('La creación de publicaciones TEST todavía requiere completar la configuración del backend.')
    expect(button('Guardar borrador TEST').element.disabled).toBe(true)
    expect(button('Guardar y publicar TEST').element.disabled).toBe(true)
    expect(emptyLegApi.save).not.toHaveBeenCalled()
  })

  it('consulta únicamente la flota LIVE para el proveedor comercial sin TEST', async () => {
    await open('/operador/empty-legs/nuevo')
    expect(emptyLegApi.testInventory).not.toHaveBeenCalled()
    expect(emptyLegApi.fleet).toHaveBeenCalledOnce()
    expect(wrapper.get('select[name=aircraft_id]').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('synthetic-light-jet-v1')
  })

  it('conserva la clave de idempotencia en reintento de igual contenido y la cambia al cambiar escenario', async () => {
    emptyLegApi.providerCapabilities.mockResolvedValueOnce(providerCapabilities(['test']))
    emptyLegApi.testInventory.mockResolvedValueOnce(testInventoryPayload())
    await open('/operador/empty-legs/nuevo')
    await wrapper.get('[name=aircraft_reference_id]').setValue('345')
    await chooseAirport(0, origin); await chooseAirport(1, destination)
    await wrapper.get('[name=departure_at]').setValue('2070-06-10T10:00:00')
    await wrapper.get('[name=arrival_at]').setValue('2070-06-10T12:30:00')
    await wrapper.get('[name=booking_deadline_at]').setValue('2070-06-10T08:00:00')
    await wrapper.get('[name=price_per_seat_minor]').setValue('2,450.00')
    emptyLegApi.save.mockRejectedValueOnce(Object.assign(new Error('temporary'), { status: 503 }))
    await submit('Guardar borrador TEST')
    const firstKey = emptyLegApi.save.mock.calls.at(-1)[2].headers['Idempotency-Key']
    await submit('Guardar borrador TEST')
    expect(emptyLegApi.save.mock.calls.at(-1)[2].headers['Idempotency-Key']).toBe(firstKey)
  })

  it('muestra etiquetas de ámbito solo cuando el backend las incluye', async () => {
    emptyLegApi.list.mockResolvedValue(page([{ ...entry(), is_test: true, financial_scope: 'test' }]))
    await open('/operador/empty-legs')
    expect(wrapper.get('.el-scope-badge').text()).toBe('TEST')
    emptyLegApi.detail.mockResolvedValue({ ...entry(), is_test: false, financial_scope: 'live' })
    await open('/operador/empty-legs/1')
    expect(wrapper.get('.el-scope-badge').text()).toBe('LIVE')
  })

  it('recalculates per-seat and total deposit values when price, seats, or percentage change', async () => {
    await open('/operador/empty-legs/nuevo')
    await wrapper.get('[name=price_per_seat_minor]').setValue('2,450.00')
    await wrapper.get('[name=offered_seats]').setValue(3)
    await wrapper.get('[name=deposit_percent]').setValue(50)

    const summary = wrapper.get('.el-commercial-summary')
    expect(summary.text()).toContain('1,225.00 MXN')
    expect(summary.text()).toContain('7,350.00 MXN')
    expect(summary.text()).toContain('3,675.00 MXN')

    await wrapper.get('[name=deposit_percent]').setValue(25)
    await wrapper.get('[name=offered_seats]').setValue(4)
    expect(summary.text()).toContain('612.50 MXN')
    expect(summary.text()).toContain('1,837.50 MXN')
    expect(summary.text()).toContain('9,800.00 MXN')
    expect(summary.text()).toContain('2,450.00 MXN')
  })

  it('states that the authorized provider inventory is empty without fabricating TEST aircraft', async () => {
    emptyLegApi.fleet.mockResolvedValue([])
    await open('/operador/empty-legs/nuevo')
    expect(wrapper.text()).toContain('Laravel no devolvió aeronaves comerciales para este proveedor.')
    expect(wrapper.text()).toContain('no reclasifica ni genera aeronaves LIVE')
    expect(wrapper.get('select[name="aircraft_id"]').findAll('option')).toHaveLength(1)
    expect(button('Guardar borrador').element.disabled).toBe(true)
  })

  it('encadena alta y publicación una vez incluso ante doble envío', async () => {
    const router = await open('/operador/empty-legs/nuevo')
    await fillCreation()
    let resolveSave
    emptyLegApi.save.mockReturnValue(
      new Promise((resolve) => {
        resolveSave = resolve
      }),
    )
    const pending = submit('Guardar y publicar')
    const duplicate = submit('Guardar y publicar')
    await flushPromises()
    expect(button('Guardar y publicar').element.disabled).toBe(true)
    expect(emptyLegApi.save).toHaveBeenCalledTimes(1)
    emptyLegApi.detail.mockResolvedValue(entry('published'))
    resolveSave(entry())
    await Promise.all([pending, duplicate])
    await vi.waitFor(() => expect(router.currentRoute.value.path).toBe('/operador/empty-legs/1'))
    expect(emptyLegApi.transition).toHaveBeenCalledExactlyOnceWith(1, 'publish')
    expect(wrapper.text()).toContain('Empty Leg publicado.')
  })

  it('conserva el borrador si falla publicación y permite navegar a edición directa', async () => {
    const router = await open('/operador/empty-legs/nuevo')
    await fillCreation()
    emptyLegApi.transition.mockRejectedValue(
      Object.assign(new Error('Aeronave no disponible.'), { status: 409 }),
    )
    await submit('Guardar y publicar')
    expect(wrapper.text()).toContain('El borrador se guardó, pero la publicación falló.')
    expect(wrapper.text()).toContain('Aeronave no disponible.')
    expect(emptyLegApi.save).toHaveBeenCalledTimes(1)
    await router.push('/operador/empty-legs/1/editar')
    await flushPromises()
    await wrapper.get('[name=offered_seats]').setValue(4)
    await submit('Guardar cambios')
    expect(emptyLegApi.save).toHaveBeenLastCalledWith(
      expect.objectContaining({ offered_seats: 4 }),
      1,
    )
  })

  it('pausa, reanuda y cancela solo tras confirmación y motivo', async () => {
    emptyLegApi.detail.mockResolvedValue(entry('published'))
    await open('/operador/empty-legs/1')
    emptyLegApi.transition.mockResolvedValueOnce(entry('paused'))
    await button('Pausar').trigger('click')
    await flushPromises()
    expect(emptyLegApi.transition).toHaveBeenLastCalledWith(1, 'pause', undefined)
    await button('Reanudar').trigger('click')
    await flushPromises()
    expect(emptyLegApi.transition).toHaveBeenLastCalledWith(1, 'publish', undefined)

    const dialog = wrapper.get('dialog').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Cancelar').trigger('click')
    expect(dialog.showModal).toHaveBeenCalled()
    await submit('Confirmar cancelación')
    expect(wrapper.text()).toContain('Indica un motivo')
    expect(emptyLegApi.transition).toHaveBeenCalledTimes(2)
    await wrapper.get('[name=reason]').setValue(' Cambio operativo ')
    emptyLegApi.transition.mockResolvedValue({
      ...entry('cancelled'),
      publication: {
        ...entry('cancelled').publication,
        cancellation_reason: 'Cambio operativo',
      },
    })
    await submit('Confirmar cancelación')
    expect(emptyLegApi.transition).toHaveBeenLastCalledWith(1, 'cancel', 'Cambio operativo')
    expect(wrapper.text()).toContain('Cambio operativo')
    expect(button('Cancelar')).toBeUndefined()
    expect(dialog.close).toHaveBeenCalled()
  })

  it.each([
    [403, 'Solo un proveedor aprobado'],
    [404, 'La autorización o el inventario TEST ya no está disponible en Laravel.'],
    [401, 'Tu sesión terminó'],
    [500, 'El servidor no pudo'],
    [undefined, 'No se pudo conectar'],
  ])('muestra errores HTTP %s sin abrir el registro', async (status, message) => {
    emptyLegApi.detail.mockRejectedValue(Object.assign(new Error('Error'), { status }))
    await open('/operador/empty-legs/1')
    expect(wrapper.get('[role=alert]').text()).toContain(message)
  })

  it('muestra errores 422 junto al campo y rechaza IDs no numéricos localmente', async () => {
    const router = await open('/operador/empty-legs/1/editar')
    emptyLegApi.save.mockRejectedValue(
      Object.assign(new Error('Datos inválidos'), {
        status: 422,
        payload: { errors: { offered_seats: ['El cupo excede la capacidad.'] } },
      }),
    )
    await submit('Guardar cambios')
    expect(wrapper.get('[name=offered_seats]').element.parentElement.textContent).toContain(
      'El cupo excede la capacidad.',
    )
    await router.push('/operador/empty-legs/no-valido')
    await flushPromises()
    expect(wrapper.text()).toContain('identificador de Empty Leg no es válido')
    expect(emptyLegApi.detail).toHaveBeenCalledTimes(1)
  })
})

describe('unidades menores y zona aeroportuaria', () => {
  it('busca zonas por ciudad, convierte los horarios y envía la selección para guardarla', async () => {
    const airportZones = new Map()
    airportZones.citiesByTimezone = new Map([
      ['America/Mexico_City', { city: 'Ciudad de México', country: 'México' }],
    ])
    emptyLegApi.airportZones.mockResolvedValue(airportZones)
    await open('/operador/empty-legs/nuevo')
    expect(emptyLegApi.timezones).toHaveBeenCalledOnce()

    await chooseAirport(0, origin)
    await chooseAirport(1, destination)
    expect(wrapper.text()).toContain('Selecciona la zona horaria')
    const timezoneCombos = wrapper.findAll('[role=combobox]')
    await timezoneCombos[0].trigger('click')
    const searches = wrapper.findAll('input[type=search]')
    await searches[0].setValue('Ciudad de México')
    expect(wrapper.get('[role=option]').text()).toContain('Ciudad de México')
    await searches[0].trigger('keydown', { key: 'ArrowDown' })
    await searches[0].trigger('keydown', { key: 'Enter' })
    await timezoneCombos[1].trigger('click')
    await wrapper.get('input[placeholder="Buscar ciudad o zona horaria"]').setValue('Europe/Madrid')
    await wrapper.get('[role=option]').trigger('click')
    await wrapper.get('[name=aircraft_id]').setValue('34')
    await wrapper.get('[name=departure_at]').setValue('2070-06-10T10:00:00')
    await wrapper.get('[name=arrival_at]').setValue('2070-06-10T20:00:00')
    await wrapper.get('[name=booking_deadline_at]').setValue('2070-06-10T08:00:00')
    await wrapper.get('[name=price_per_seat_minor]').setValue('2,450.00')
    await wrapper.get('[name=offered_seats]').setValue(3)
    expect(wrapper.text()).not.toContain('America/Mexico_City')
    await submit('Guardar borrador')

    const payload = emptyLegApi.save.mock.calls[0][0]
    expect(payload.departure_at).toBe('2070-06-10T16:00:00.000Z')
    expect(payload.arrival_at).toBe('2070-06-10T18:00:00.000Z')
    expect(payload.booking_deadline_at).toBe('2070-06-10T14:00:00.000Z')
    expect(payload.origin_timezone).toBe('America/Mexico_City')
    expect(payload.destination_timezone).toBe('Europe/Madrid')
  })

  it('recupera las zonas y conserva las horas locales al editar una publicación existente', async () => {
    emptyLegApi.detail.mockResolvedValue({
      ...entry(),
      origin_timezone: 'Europe/Madrid',
      destination_timezone: 'Europe/London',
    })
    await open('/operador/empty-legs/1/editar')
    expect(wrapper.get('[name=departure_at]').element.value).toBe('2070-06-10T18:00')
    expect(wrapper.get('[name=arrival_at]').element.value).toBe('2070-06-10T18:30')
    expect(wrapper.get('[name=booking_deadline_at]').element.value).toBe('2070-06-10T16:00')
    await wrapper.get('[name=offered_seats]').setValue(4)
    await submit('Guardar cambios')
    expect(emptyLegApi.save).toHaveBeenCalledWith(
      expect.objectContaining({
        origin_timezone: 'Europe/Madrid',
        destination_timezone: 'Europe/London',
        departure_at: '2070-06-10T16:00:00.000Z',
        arrival_at: '2070-06-10T17:30:00.000Z',
        booking_deadline_at: '2070-06-10T14:00:00.000Z',
      }),
      1,
    )
  })

  it('preserva el instante original si la hora local de una publicación cae en el cambio estacional ambiguo', async () => {
    emptyLegApi.detail.mockResolvedValue({
      ...entry(),
      origin_timezone: 'America/New_York',
      destination_timezone: 'America/New_York',
      departure_at: '2030-11-03T05:30:00.000Z',
      arrival_at: '2030-11-03T07:30:00.000Z',
      publication: {
        ...entry().publication,
        booking_deadline_at: '2030-11-03T04:00:00.000Z',
      },
    })
    await open('/operador/empty-legs/1/editar')
    expect(wrapper.get('[name=departure_at]').element.value).toBe('2030-11-03T01:30')
    await wrapper.get('[name=offered_seats]').setValue(4)
    await submit('Guardar cambios')
    expect(emptyLegApi.save).toHaveBeenCalledWith(
      expect.objectContaining({
        departure_at: '2030-11-03T05:30:00.000Z',
        arrival_at: '2030-11-03T07:30:00.000Z',
        booking_deadline_at: '2030-11-03T04:00:00.000Z',
      }),
      1,
    )
  })

  it('muestra un error discreto y permite reintentar la carga del catálogo', async () => {
    emptyLegApi.timezones
      .mockRejectedValueOnce(new Error('Servicio temporalmente no disponible'))
      .mockResolvedValueOnce(['Europe/Madrid'])
    await open('/operador/empty-legs/nuevo')
    expect(wrapper.text()).toContain('No se pudo cargar el catálogo dinámico de zonas horarias.')
    await button('Reintentar').trigger('click')
    await flushPromises()
    expect(emptyLegApi.timezones).toHaveBeenCalledTimes(2)
    expect(wrapper.text()).not.toContain(
      'No se pudo cargar el catálogo dinámico de zonas horarias.',
    )
  })

  it('convierte sin aritmética de punto flotante y respeta exponentes de moneda', () => {
    expect(toMinor('850', 'USD')).toBe(85000)
    expect(toMinor('2,450', 'MXN')).toBe(245000)
    expect(toMinor('1,200.50', 'USD')).toBe(120050)
    expect(toMinor('850', 'JPY')).toBe(850)
    expect(toMinor('1.125', 'KWD')).toBe(1125)
    expect(toMinor('1.125', 'USD')).toBeNull()
    expect(fromMinor(120050, 'USD')).toBe('1200.50')
  })

  it('convierte cada hora en su zona y rechaza entradas ambiguas o inexistentes', () => {
    expect(toUtc('2035-06-10T10:00', 'America/Mexico_City')).toBe('2035-06-10T16:00:00.000Z')
    expect(toUtc('2035-06-10T12:30', 'America/Cancun')).toBe('2035-06-10T17:30:00.000Z')
    expect(toWallTime('2035-06-10T17:30:00Z', 'America/Cancun')).toBe('2035-06-10T12:30:00')
    expect(() => toUtc('2030-11-03T01:30', 'America/New_York')).toThrow(/ambigua/)
    expect(() => toUtc('2030-03-10T02:30', 'America/New_York')).toThrow(/inexistente/)
    expect(() => toUtc('2035-06-10T10:00', '')).toThrow(/zona horaria/)
  })
})

it('no reenvía un alta a un backend alternativo cuando falla la conexión', async () => {
  vi.resetModules()
  vi.stubEnv('VITE_API_URL', 'https://primary.example/api/v1')
  vi.stubEnv('VITE_BACKEND_ORIGIN', 'https://primary.example')
  vi.stubEnv('VITE_FALLBACK_API_BASE_URL', 'https://secondary.example/api/v1')
  vi.stubEnv('VITE_FALLBACK_BACKEND_ORIGIN', 'https://secondary.example')
  const transport = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
  vi.stubGlobal('fetch', transport)
  try {
    const { emptyLegApi: api } = await import('../features/operator/empty-legs/emptyLegApi')
    await expect(api.save({ aircraft_id: 1 })).rejects.toThrow(
      'No fue posible conectar con el servicio local ni con el servidor remoto.',
    )
    expect(transport).toHaveBeenCalledTimes(1)
    expect(transport.mock.calls[0][0]).toBe('https://primary.example/api/v1/operator/empty-legs')
  } finally {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.resetModules()
  }
})
