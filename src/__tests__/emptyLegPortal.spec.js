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
const aircraft = { id: 34, model: 'Citation', registration: 'XA-XXX', capacity: 6 }
const entry = (status = 'draft') => ({
  id: 1,
  aircraft,
  origin_airport: origin,
  destination_airport: destination,
  departure_at: '2070-06-10T16:00:00Z',
  arrival_at: '2070-06-10T17:30:00Z',
  publication: {
    status,
    display_status: status,
    archived_at: status === 'archived' ? '2070-01-01T00:00:00Z' : null,
    allowed_actions: ({
      draft: ['edit', 'publish', 'cancel', 'delete'],
      published: ['pause', 'cancel'],
      paused: ['edit', 'publish', 'cancel'],
      cancelled: ['archive'],
      archived: ['restore'],
    })[status] || [],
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
  const submitter = button(label).element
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
  vi.spyOn(emptyLegApi, 'aircraftStatus').mockResolvedValue({ approved: true })
  vi.spyOn(emptyLegApi, 'airportZones').mockResolvedValue(
    new Map([
      [10, origin.timezone],
      [20, destination.timezone],
    ]),
  )
  vi.spyOn(emptyLegApi, 'save').mockResolvedValue(entry())
  vi.spyOn(emptyLegApi, 'transition').mockResolvedValue(entry('published'))
  vi.spyOn(emptyLegApi, 'archive').mockResolvedValue(entry('archived'))
  vi.spyOn(emptyLegApi, 'restore').mockResolvedValue(entry('cancelled'))
  vi.spyOn(emptyLegApi, 'deleteDraft').mockResolvedValue({ deleted: true })
})

afterEach(() => {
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
    expect(wrapper.text()).toContain('En esta página')
    expect(wrapper.text()).toContain('Pausado 1')
    expect(wrapper.text()).toContain('Página 2 de 3')
    expect(wrapper.get('[role=region]').attributes('tabindex')).toBe('0')
    expect(button('Reanudar')).toBeTruthy()
    expect(button('Pausar')).toBeUndefined()
    expect(wrapper.text()).not.toContain('41')
  })

  it('muestra el estado vacío', async () => {
    await open('/operador/empty-legs')
    expect(wrapper.text()).toContain('Aún no tienes Empty Legs registrados.')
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
    emptyLegApi.list.mockResolvedValueOnce(page([entry('cancelled')])).mockResolvedValueOnce(page([]))
    await open('/operador/empty-legs')
    const dialog = wrapper.get('dialog[aria-labelledby="el-archive-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Archivar').trigger('click')
    expect(dialog.showModal).toHaveBeenCalled()
    expect(wrapper.text()).toContain('Su historial de reservaciones y movimientos financieros permanecerá disponible.')
    expect(button('Confirmar archivado')).toBeTruthy()
    await submit('Confirmar archivado')
    expect(emptyLegApi.archive).toHaveBeenCalledWith(1)
    expect(emptyLegApi.list).toHaveBeenCalledTimes(2)
    expect(wrapper.text()).toContain('Aún no tienes Empty Legs registrados.')
  })

  it('elimina lógicamente un borrador solo después de confirmar', async () => {
    emptyLegApi.list.mockResolvedValueOnce(page([entry('draft')])).mockResolvedValueOnce(page([]))
    await open('/operador/empty-legs')
    const dialog = wrapper.get('dialog[aria-labelledby="el-archive-title"]').element
    dialog.showModal = vi.fn()
    dialog.close = vi.fn()
    await button('Eliminar borrador').trigger('click')
    expect(dialog.showModal).toHaveBeenCalled()
    expect(wrapper.text()).toContain('El registro permanecerá conservado en el historial administrativo.')
    await submit('Confirmar eliminación lógica')
    expect(emptyLegApi.deleteDraft).toHaveBeenCalledWith(1)
    expect(emptyLegApi.list).toHaveBeenCalledTimes(2)
  })

  it('restaura desde el filtro Archivados sin volver a publicar', async () => {
    const archived = {
      ...entry('cancelled'),
      publication: { ...entry('cancelled').publication, display_status: 'archived', archived_at: '2070-01-01T00:00:00Z', allowed_actions: ['restore'] },
    }
    emptyLegApi.list.mockResolvedValueOnce(page([archived])).mockResolvedValueOnce(page([entry('cancelled')]))
    const router = await open('/operador/empty-legs?status=archived')
    await button('Restaurar').trigger('click')
    await flushPromises()
    expect(emptyLegApi.restore).toHaveBeenCalledWith(1)
    expect(router.currentRoute.value.query.status).toBeUndefined()
    expect(emptyLegApi.transition).not.toHaveBeenCalled()
  })

  it('registra un borrador con aeronave propia, IDs canónicos e instantes UTC', async () => {
    const router = await open('/operador/empty-legs/nuevo')
    expect(wrapper.get('select[name="aircraft_id"]').text()).toContain('XA-XXX')
    expect(wrapper.get('input[name=deposit_percent]').element.value).toBe('50')
    await fillCreation()
    await submit('Guardar borrador')
    expect(emptyLegApi.save).toHaveBeenCalledWith(
      {
        aircraft_id: 34,
        origin_airport_id: 10,
        destination_airport_id: 20,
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
    expect(wrapper.text()).toContain('El registro se guardó.')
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
    [404, 'No se encontró el Empty Leg'],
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
    expect(() => toUtc('2035-06-10T10:00', '')).toThrow(/IANA/)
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
