import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AircraftBaseAirportPicker from '../features/operator/portal/secciones/AircraftBaseAirportPicker.vue'
import {
  buildAircraftMutationCandidates,
  buildAircraftPayload,
  buildAircraftWizardStepErrors,
} from '../features/operator/portal/utilidadesWizardAeronave'
import { api } from '../lib/api'
import { requestWithCandidates } from '../lib/backendCrud'

vi.mock('../lib/api', () => ({ api: { get: vi.fn(), post: vi.fn() } }))

const airport = {
  id: 42,
  name: 'Aeropuerto Internacional',
  city: 'Monterrey',
  country: 'México',
  icao: 'MMMY',
  iata: 'MTY',
}

afterEach(() => {
  vi.useRealTimers()
  vi.resetAllMocks()
})

describe('Base operativa en el alta del proveedor', () => {
  it('busca en el catálogo, distingue opciones de una ciudad y borra la selección al escribir', async () => {
    vi.useFakeTimers()
    api.get.mockResolvedValue({
      airports: [
        airport,
        { ...airport, id: 43, name: 'Aeropuerto del Norte', icao: 'MMAN', iata: 'NTR' },
        { ...airport, id: 44, status: 'inactive' },
        { ...airport, id: null },
      ],
    })
    const wrapper = mount(AircraftBaseAirportPicker)
    const input = wrapper.get('input')

    await input.setValue('Monterrey')
    await vi.advanceTimersByTimeAsync(220)
    expect(api.get).toHaveBeenCalledWith('/airports/search', {
      query: { search: 'Monterrey', q: 'Monterrey', term: 'Monterrey', limit: 20 },
    })
    const options = wrapper.findAll('button')
    expect(options.map((option) => option.text())).toEqual([
      'Aeropuerto Internacional · MMMY / MTYMonterrey, México',
      'Aeropuerto del Norte · MMAN / NTRMonterrey, México',
    ])
    await options[1].trigger('click')
    const selected = wrapper.emitted('update:modelValue').at(-1)[0]
    expect(selected.id).toBe(43)
    await wrapper.setProps({ modelValue: selected })
    expect(input.element.value).toContain('MMAN / NTR')

    await input.setValue('México')
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual([null])
    await vi.advanceTimersByTimeAsync(220)
    expect(api.get.mock.calls.at(-1)[1].query.q).toBe('México')
    wrapper.unmount()
  })

  it('descarta una respuesta anterior y muestra el error si falla el catálogo', async () => {
    vi.useFakeTimers()
    let resolvePrevious
    api.get
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolvePrevious = resolve
        }),
      )
      .mockRejectedValueOnce(new Error('offline'))
    const wrapper = mount(AircraftBaseAirportPicker)
    const input = wrapper.get('input')
    await input.setValue('MMMY')
    await vi.advanceTimersByTimeAsync(220)
    await input.setValue('MTY')
    await vi.advanceTimersByTimeAsync(220)
    resolvePrevious({ airports: [airport] })
    await flushPromises()
    expect(api.get.mock.calls.map((call) => call[1].query.q)).toEqual(['MMMY', 'MTY'])
    expect(wrapper.findAll('button')).toHaveLength(0)
    expect(wrapper.get('[role="status"]').text()).toContain('No se pudo consultar')
    wrapper.unmount()
  })

  it('exige una selección en el alta y conserva los dos campos en las rutas y el payload mínimo', async () => {
    const form = { name: 'Avión', category: 'Heavy Jet', base: airport.icao, year: '2020' }
    const validation = { resolveAircraftYearNumber: Number, requireBaseAirportSelection: true }
    expect(buildAircraftWizardStepErrors(1, form, validation)).toHaveProperty('base')
    expect(buildAircraftWizardStepErrors(1, { ...form, baseAirport: airport }, validation)).toEqual(
      {},
    )
    expect(
      buildAircraftWizardStepErrors(1, form, { ...validation, requireBaseAirportSelection: false }),
    ).toEqual({})

    const payloadOptions = {
      inferAircraftEngineType: () => '',
      nullableText: (value) => value || null,
      resolveAircraftYearNumber: Number,
      knotsToKmh: Number,
    }
    expect(buildAircraftPayload(form, payloadOptions)).not.toHaveProperty('base_airport_id')
    const payload = buildAircraftPayload(form, { ...payloadOptions, baseAirportId: airport.id })
    const candidates = buildAircraftMutationCandidates({
      providerPath: '/proveedor/aeronaves',
      operatorPath: '/operator/aircraft',
      payload,
    })
    expect(candidates).toHaveLength(4)
    for (const { body } of candidates) {
      expect(body).toMatchObject({ base_airport: airport.icao, base_airport_id: airport.id })
    }

    api.post.mockResolvedValueOnce({ aircraft: { id: 1 } })
    await requestWithCandidates(candidates)
    expect(api.post.mock.calls.map(([path]) => path)).toEqual(['/proveedor/aeronaves'])

    api.post.mockClear()
    api.post
      .mockRejectedValueOnce(Object.assign(new Error('Ruta no disponible'), { status: 404 }))
      .mockResolvedValueOnce({ aircraft: { id: 2 } })
    await requestWithCandidates(candidates)
    expect(api.post.mock.calls.map(([path, body]) => [path, body.base_airport_id])).toEqual([
      ['/proveedor/aeronaves', airport.id],
      ['/operator/aircraft', airport.id],
    ])
  })
})
