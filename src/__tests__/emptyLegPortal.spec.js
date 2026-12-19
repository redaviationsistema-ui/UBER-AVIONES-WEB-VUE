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
  vi.spyOn(emptyLegApi, 'aircraftStatus').mockResolvedValue({ approved: true })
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
    expect(wrapper.get('input[name=deposit_percent]').element.value).toBe('50')
    await fillCreation()
    expect(wrapper.text()).toContain('1 h 30 min')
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
    [404, 'Este vuelo ya no está disponible o no tienes acceso a él.'],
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
    expect(wrapper.text()).not.toContain('Laravel')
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
