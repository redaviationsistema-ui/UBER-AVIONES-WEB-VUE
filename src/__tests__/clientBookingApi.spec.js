import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    api: {
      ...actual.api,
      get: vi.fn(),
      post: vi.fn(),
      postForm: vi.fn(),
      patch: vi.fn(),
      put: vi.fn(),
      delete: vi.fn(),
      download: vi.fn(),
    },
  }
})

import {
  buildFlightRequestPayload,
  createClientCheckout,
  deriveClientWorkflowStatus,
  getClientFlightBrief,
  getClientTrips,
  inferDistanceUnit,
  inferEngineType,
  markClientTripPaymentConfirmed,
  markClientTripReadyForPayment,
  normalizeTrip,
  saveClientAssistedPayment,
  searchClientFlights,
  uploadClientPaymentProof,
} from '../features/client/clientBookingApi'
import { api } from '../lib/api'
import {
  resolveMostAdvancedWorkflowValue,
  resolveSharedWorkflowStatus,
  resolveWorkflowState,
} from '../utils/flightWorkflow'

beforeEach(() => {
  vi.clearAllMocks()
})

describe('inferDistanceUnit', () => {
  it('keeps matched_options distance_km values in kilometers by default', () => {
    expect(
      inferDistanceUnit(
        {
          distance_km: 1291.73,
        },
        'matched_options',
      ),
    ).toBe('km')
  })

  it('respects explicit nautical-mile units when provided', () => {
    expect(
      inferDistanceUnit({
        distance_km: 697.48,
        distance_unit: 'nm',
      }),
    ).toBe('nm')
  })
})

describe('inferEngineType', () => {
  it('infers turbofan for current jet models', () => {
    expect(inferEngineType({ category: 'Heavy Jet', model: 'GULFSTREAM G-IV' })).toBe('turbofan')
    expect(inferEngineType({ category: 'Heavy Jet', model: 'GULFSTREAM G450' })).toBe('turbofan')
    expect(inferEngineType({ category: 'Light Jet', model: 'LEARJET 31A' })).toBe('turbofan')
    expect(inferEngineType({ category: 'Mid Jet', model: 'HAWKER 800XPI' })).toBe('turbofan')
    expect(inferEngineType({ category: 'Mid Jet', model: 'HAWKER 800A' })).toBe('turbofan')
    expect(inferEngineType({ category: 'Mid Jet', model: 'GULFSTREAM G200' })).toBe('turbofan')
    expect(inferEngineType({ category: 'Light Jet', model: 'CESSNA CITATION II (550)' })).toBe(
      'turbofan',
    )
    expect(inferEngineType({ category: 'Heavy Jet', model: 'CESSNA CITATION 750' })).toBe(
      'turbofan',
    )
  })

  it('infers turboprop for current prop models', () => {
    expect(inferEngineType({ category: 'Turboprop', model: 'KING AIR' })).toBe('turboprop')
    expect(inferEngineType({ category: 'Turboprop', model: 'KING AIR C90GT' })).toBe('turboprop')
    expect(inferEngineType({ category: 'Turboprop', model: 'PILATUS PC-12' })).toBe('turboprop')
  })

  it('infers turboshaft for current helicopter models', () => {
    expect(inferEngineType({ category: 'Helicoptero', model: 'AGUSTA A109E POWER VIP' })).toBe(
      'turboshaft',
    )
    expect(inferEngineType({ category: 'Helicoptero', model: 'BELL 505' })).toBe('turboshaft')
  })
})

describe('buildFlightRequestPayload', () => {
  it('defaults flight_base_source to pricing_trip_hours for dynamic quote parity', () => {
    const payload = buildFlightRequestPayload({
      trip_type: 'one_way',
      passengers: 2,
      legs: [
        {
          origin: 'MMTO',
          destination: 'MMGM',
          date: '2026-08-20',
          time: '09:00',
        },
      ],
    })

    expect(payload.flight_base_source).toBe('pricing_trip_hours')
  })

  it('preserves billable_hours only when it is explicitly requested', () => {
    const payload = buildFlightRequestPayload({
      trip_type: 'one_way',
      passengers: 2,
      flight_base_source: 'billable_hours',
      legs: [
        {
          origin: 'MMTO',
          destination: 'MMGM',
          date: '2026-08-20',
          time: '09:00',
        },
      ],
    })

    expect(payload.flight_base_source).toBe('billable_hours')
  })

  it('preserves backend airport identity and ICAO for every selected leg', () => {
    const payload = buildFlightRequestPayload({
      trip_type: 'one_way',
      passengers: 2,
      legs: [
        {
          origin: 'MEX',
          originAirport: { id: 10, code: ' mmmx ', iata: 'MEX', latitude: 99 },
          destination: 'TLC',
          destinationAirport: { id: 20, icao: 'mmto', iata: 'TLC', longitude: 99 },
          date: '2026-08-20',
          time: '09:00',
        },
      ],
    })

    expect(payload).toMatchObject({
      origin_airport_id: 10,
      origin_icao: 'MMMX',
      destination_airport_id: 20,
      destination_icao: 'MMTO',
      legs: [
        {
          origin_airport_id: 10,
          origin_icao: 'MMMX',
          destination_airport_id: 20,
          destination_icao: 'MMTO',
        },
      ],
    })
    expect(payload.origin_airport.latitude).toBeUndefined()
    expect(payload.legs[0].destination_airport.longitude).toBeUndefined()
  })

  it('does not let a stale selected-airport object override distinct visible ICAO codes', () => {
    const staleToluca = { id: 5828, code: 'MMTO', iata: 'TLC', name: 'Toluca' }
    const payload = buildFlightRequestPayload({
      trip_type: 'one_way',
      passengers: 2,
      legs: [
        {
          origin: 'MMTO',
          originAirport: staleToluca,
          destination: 'MMMM',
          destinationAirport: staleToluca,
          date: '2026-07-27',
          time: '11:00',
        },
      ],
    })

    expect(payload.legs[0]).toMatchObject({
      origin_airport_id: 5828,
      origin_icao: 'MMTO',
      destination_airport_id: null,
      destination_icao: 'MMMM',
    })
    expect(payload.legs[0].destination_airport).toMatchObject({
      id: null,
      icao: 'MMMM',
    })
  })

  it('keeps MMTO and MMMM distinct across initial search and refresh', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          id: 'preview-20',
          aircraft_id: 20,
          aircraft_name: 'Citation Test',
          base_price: 1000,
          taxes: 160,
          total: 1160,
          pricing_breakdown: {
            subtotal: 1000,
            taxes: 160,
            total: 1160,
            billable_hours: 1,
            segment_count: 1,
          },
        },
      ],
    })
    const staleToluca = { id: 5828, code: 'MMTO', iata: 'TLC', name: 'Toluca' }
    const itinerary = {
      trip_type: 'one_way',
      passengers: 1,
      legs: [
        {
          origin: 'MMTO',
          originAirport: staleToluca,
          destination: 'MMMM',
          destinationAirport: staleToluca,
          date: '2026-07-27',
          time: '16:00',
        },
      ],
    }

    await searchClientFlights(itinerary)
    await searchClientFlights(itinerary)

    expect(api.post).toHaveBeenCalledTimes(2)
    for (const [, payload] of api.post.mock.calls) {
      expect(payload.legs[0]).toMatchObject({
        origin: 'MMTO',
        origin_icao: 'MMTO',
        destination: 'MMMM',
        destination_icao: 'MMMM',
      })
      expect(payload.legs[0].origin_airport_id).not.toBe(
        payload.legs[0].destination_airport_id,
      )
    }
  })

  it('preserves the exact selected aircraft model and omits client-side price fields', () => {
    const payload = buildFlightRequestPayload({
      trip_type: 'one_way',
      trip_label: 'Ida',
      passengers: 4,
      preference: 'Midsize Jet',
      aircraft: 'HAWKER 800XPI',
      aircraft_model: 'HAWKER 800XPI',
      aircraft_id: 91,
      provider_id: 14,
      match_id: 'match-91',
      base_price: 11000,
      operational_fee: 2400,
      subtotal_before_multipliers: 13400,
      final_price: 15900,
      legs: [
        {
          origin: 'TLC',
          destination: 'MTY',
          date: '2026-05-19',
          time: '09:00',
        },
      ],
    })

    expect(payload.aircraft_type).toBe('HAWKER 800XPI')
    expect(payload.aircraft_model).toBe('HAWKER 800XPI')
    expect(payload.assigned_aircraft_model).toBe('HAWKER 800XPI')
    expect(payload.aircraft_name).toBe('HAWKER 800XPI')
    expect(payload.aircraft_id).toBe(91)
    expect(payload.provider_id).toBe(14)
    expect(payload.match_id).toBe('match-91')
    expect(payload.base_price).toBeUndefined()
    expect(payload.subtotal).toBeUndefined()
    expect(payload.total).toBeUndefined()
    expect(payload.estimated_total).toBeUndefined()
    expect(payload.final_price).toBeUndefined()
    expect(payload.selected_card_price).toBeUndefined()
    expect(payload.pricing_context).toBeUndefined()
  })
})

describe('createClientCheckout', () => {
  it('reuses the same in-flight checkout request and sends an idempotency key', async () => {
    let resolver = null
    api.post.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolver = resolve
        }),
    )

    const payload = {
      reservation_id: 44,
      hold_id: 'hold-77',
      contact_email: 'CLIENTE@EMPRESA.COM',
    }

    const firstRequest = createClientCheckout(12, payload, { timeoutMs: 30000 })
    const secondRequest = createClientCheckout(12, payload, { timeoutMs: 30000 })
    await Promise.resolve()

    expect(api.post).toHaveBeenCalledTimes(1)

    expect(api.post.mock.calls[0][2].headers['Idempotency-Key']).toBe(
      'client-checkout:12:44:hold-77:cliente@empresa.com',
    )

    resolver({
      checkout_url: 'https://checkout.stripe.test/session_123',
      checkout_session_id: 'cs_test_123',
    })

    await expect(firstRequest).resolves.toMatchObject({
      checkout_session_id: 'cs_test_123',
    })
    await expect(secondRequest).resolves.toMatchObject({
      checkout_session_id: 'cs_test_123',
    })

    api.post.mockResolvedValueOnce({
      checkout_url: 'https://checkout.stripe.test/session_456',
      checkout_session_id: 'cs_test_456',
    })

    await expect(createClientCheckout(12, payload, { timeoutMs: 30000 })).resolves.toMatchObject({
      checkout_session_id: 'cs_test_456',
    })
    expect(api.post).toHaveBeenCalledTimes(2)
  })
})

describe('searchClientFlights', () => {
  it('returns page metadata and forwards an additional-page offset when requested', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          aircraft_id: 275,
          model: 'PIPER M500',
          source_origin: 'MMTO',
          total: 4611.42,
          pricing_breakdown: { total_amount: 4611.42 },
        },
      ],
      pagination: { total: 18, limit: 12, offset: 12, has_more: false, next_offset: null },
    })
    api.get.mockResolvedValue({ aircraft: [] })

    const result = await searchClientFlights(
      {
        trip_type: 'one_way',
        passengers: 1,
        limit: 12,
        offset: 12,
        legs: [{ origin: 'MMTO', destination: 'MMLO', date: '2027-01-10', time: '10:00' }],
      },
      { returnPage: true },
    )

    expect(result.matches.map((match) => match.aircraft_id)).toContain(275)
    expect(result.pagination).toEqual({
      total: 18,
      limit: 12,
      offset: 12,
      has_more: false,
      next_offset: null,
    })
    expect(api.post.mock.calls[0][1]).toMatchObject({ limit: 12, offset: 12 })
  })

  it('returns an empty result without reporting a technical error when no local aircraft is eligible', async () => {
    api.post.mockResolvedValue({
      success: true,
      matches: [],
      options: [],
    })

    await expect(
      searchClientFlights({
        trip_type: 'one_way',
        passengers: 4,
        legs: [
          {
            origin: 'MMQT',
            destination: 'MMMM',
            date: '2026-07-28',
            time: '05:00',
          },
        ],
      }),
    ).resolves.toEqual([])

    expect(api.get).not.toHaveBeenCalled()
  })

  it('uses overnight_cost as the applied overnight charge when backend fee is only informational', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          id: 'match-overnight',
          aircraft_name: 'Learjet 31A',
          base_price: 19500,
          expense_fee: 1000,
          total: 23780,
          taxes: 3280,
          overnight_fee: 3000,
          overnight_cost: 0,
          overnight_nights: 0,
          source_origin: 'TLC',
          based_at_origin: true,
          base_airport_match: true,
          pricing_breakdown: {
            overnight_fee: 3000,
            overnight_cost: 0,
            overnight_nights: 0,
          },
        },
      ],
    })
    api.get.mockResolvedValue({ aircraft: [] })

    const [quote] = await searchClientFlights({
      trip_type: 'one_way',
      passengers: 4,
      legs: [
        {
          origin: 'TLC',
          destination: 'CUN',
          date: '2026-06-20',
          time: '09:00',
        },
      ],
    })

    expect(quote.overnight_fee).toBe(3000)
    expect(quote.overnight_cost).toBe(0)
    expect(quote.overnight_fees).toBe(0)
    expect(quote.debug_pricing?.overnight_cost).toBe(0)
  })

  it('keeps backend repositioned matches when no exact-base option exists', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          id: 'match-other-base',
          aircraft_name: 'Gulfstream G-IV',
          source_origin: 'MMTO',
          based_at_origin: false,
          base_airport_match: false,
          requires_repositioning: true,
          total: 20787,
          repositioning: {
            origin_icao: 'MMTO',
            destination_icao: 'MMQT',
            distance_nm: 92,
            flight_hours: 0.6,
            billable_hours: 0.75,
            cost: 2800,
          },
          pricing_breakdown: {
            total_amount: 20787,
            repositioning_hours: 1.2,
          },
        },
      ],
    })
    api.get.mockResolvedValue({ aircraft: [] })

    const results = await searchClientFlights({
      trip_type: 'one_way',
      passengers: 4,
      legs: [
        {
          origin: 'MMQT',
          destination: 'MMMM',
          date: '2026-07-27',
          time: '04:00',
        },
      ],
    })

    expect(results).toHaveLength(1)
    expect(results[0]).toMatchObject({
      aircraft: 'Gulfstream G-IV',
      requires_repositioning: true,
      base_airport_match: false,
      repositioning_distance_nm: 92,
    })
  })

  it('prefers pricing.total_amount over stale top-level total values', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          id: 'match-hawker',
          aircraft_id: 'aircraft-hawker',
          aircraft_name: 'HAWKER 800A',
          total: 13535,
          final_price: 'USD 13,535',
          pricing: {
            total_amount: 14493,
          },
          pricing_breakdown: {
            total_amount: 14493,
            customer_flight_cost: 10000,
          },
        },
      ],
    })
    api.get.mockResolvedValue({ aircraft: [] })

    const [quote] = await searchClientFlights({
      trip_type: 'one_way',
      passengers: 4,
      legs: [
        {
          origin: 'MMAS',
          destination: 'MMGL',
          date: '2026-07-27',
          time: '10:00',
        },
      ],
    })

    expect(quote.total).toBe(14493)
    expect(quote.total_amount).toBe(14493)
    expect(quote.final_price).toBe('USD 14,493')
  })

  it.each([
    {
      name: 'one way based at origin with a two-hour minimum',
      tripType: 'one_way',
      routeHours: 0.92,
      finalBillableHours: 2,
      legs: [{ origin: 'MMTO', destination: 'MMIA', duration_hours: 0.92 }],
      basedAtOrigin: true,
      repositioningHours: 0,
    },
    {
      name: 'round trip with repositioning and a three-hour minimum',
      tripType: 'round_trip',
      routeHours: 1.83,
      finalBillableHours: 3,
      legs: [
        { origin: 'MMTO', destination: 'MMIA', duration_hours: 0.92 },
        { origin: 'MMIA', destination: 'MMTO', duration_hours: 0.91 },
      ],
      basedAtOrigin: false,
      repositioningHours: 0.75,
    },
    {
      name: 'multi-destination route with a four-hour minimum',
      tripType: 'multi_leg',
      routeHours: 2.75,
      finalBillableHours: 4,
      legs: [
        { origin: 'MMTO', destination: 'MMIA', duration_hours: 0.92 },
        { origin: 'MMIA', destination: 'MMGL', duration_hours: 0.68 },
        { origin: 'MMGL', destination: 'MMTO', duration_hours: 1.15 },
      ],
      basedAtOrigin: true,
      repositioningHours: 0,
    },
  ])(
    'keeps route duration, billable hours, repositioning, and backend price separate: $name',
    async ({
      tripType,
      routeHours,
      finalBillableHours,
      legs,
      basedAtOrigin,
      repositioningHours,
    }) => {
      api.post.mockResolvedValue({
        matches: [
          {
            id: `match-${tripType}`,
            aircraft_id: `aircraft-${tripType}`,
            aircraft_name: 'Dynamic Test Jet',
            trip_type: tripType,
            based_at_origin: basedAtOrigin,
            requires_repositioning: repositioningHours > 0,
            total: 11111,
            final_price: 11111,
            pricing_breakdown: {
              display_route_hours: routeHours,
              route_billable_hours: routeHours,
              final_billable_hours: finalBillableHours,
              billable_hours: finalBillableHours + repositioningHours,
              repositioning_hours: repositioningHours,
              total_amount: 23456,
              client_legs: legs,
            },
          },
        ],
      })

      const [quote] = await searchClientFlights({
        trip_type: tripType,
        passengers: 3,
        legs: legs.map((leg, index) => ({
          origin: leg.origin,
          destination: leg.destination,
          date: `2026-08-${String(10 + index).padStart(2, '0')}`,
          time: index === 0 ? '09:00' : '11:00',
        })),
      })

      expect(quote.display_flight_hours).toBe(routeHours)
      expect(quote.final_billable_hours).toBe(finalBillableHours)
      expect(quote.billable_hours).toBe(finalBillableHours + repositioningHours)
      expect(quote.pricing_breakdown.repositioning_hours).toBe(repositioningHours)
      expect(quote.total_amount).toBe(23456)
      expect(quote.total).toBe(23456)
    },
  )

  it('sums backend client legs only as the final visible-duration fallback', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          id: 'match-legs-fallback',
          aircraft_id: 'aircraft-legs-fallback',
          aircraft_name: 'Leg Fallback Jet',
          pricing_breakdown: {
            display_route_hours: 106 / 60,
            final_billable_hours: 4,
            billable_hours: 4.5,
            repositioning_hours: 0.5,
            total_amount: 30000,
            client_legs: [
              { origin: 'MMTO', destination: 'MMIA', duration_minutes: 55 },
              { origin: 'MMIA', destination: 'MMTO', duration: '0 h 51 min' },
            ],
          },
        },
      ],
    })

    const [quote] = await searchClientFlights({
      trip_type: 'round_trip',
      passengers: 2,
      legs: [
        { origin: 'MMTO', destination: 'MMIA', date: '2026-08-10', time: '09:00' },
        { origin: 'MMIA', destination: 'MMTO', date: '2026-08-11', time: '12:00' },
      ],
    })

    expect(quote.display_flight_hours).toBeCloseTo(106 / 60)
    expect(quote.display_flight_hours).not.toBe(quote.billable_hours)
  })

  it('preserves and sums a complete itinerary supplied at response level', async () => {
    api.post.mockResolvedValue({
      trip_type: 'multi_leg',
      departure_datetime: '2026-08-28T09:00:00',
      return_datetime: '2026-08-31T09:00:00',
      client_legs: [
        { origin: 'MMTO', destination: 'MMIA', direct_hours: 0.92 },
        { origin: 'MMIA', destination: 'MMGL', direct_hours: 0.68 },
        { origin: 'MMGL', destination: 'MMTO', direct_hours: 1.15 },
      ],
      matches: [
        {
          id: 'match-top-level-legs',
          aircraft_id: 'aircraft-top-level-legs',
          aircraft_name: 'Top Level Legs Jet',
          trip_time: '55 min',
          pricing_breakdown: {
            display_route_hours: 2.75,
            route_billable_hours: 0.92,
            final_billable_hours: 4,
            billable_hours: 4.75,
            repositioning_hours: 0.75,
            total_amount: 42000,
          },
        },
      ],
    })

    const [quote] = await searchClientFlights({
      trip_type: 'multi_leg',
      passengers: 3,
      legs: [
        { origin: 'MMTO', destination: 'MMIA', date: '2026-08-28', time: '09:00' },
        { origin: 'MMIA', destination: 'MMGL', date: '2026-08-29', time: '09:00' },
        { origin: 'MMGL', destination: 'MMTO', date: '2026-08-31', time: '09:00' },
      ],
    })

    expect(quote.client_legs).toHaveLength(3)
    expect(quote.displayedFlightHours).toBeCloseTo(2.75)
    expect(quote.display_flight_hours).toBeCloseTo(2.75)
    expect(quote.display_flight_hours).not.toBe(0.92)
    expect(quote.display_flight_hours).not.toBe(quote.billable_hours)
    expect(quote.departure_datetime).toBe('2026-08-28T09:00:00')
    expect(quote.return_datetime).toBe('2026-08-31T09:00:00')
    expect(quote.trip_type).toBe('multi_leg')
  })

  it('does not show catalog fallback quotes when the backend preview is unavailable', async () => {
    api.post.mockRejectedValue(new Error('backend unavailable'))
    api.get.mockResolvedValue({
      aircraft: [
        {
          id: 1,
          name: 'Fallback Jet A',
          category: 'Light Jet',
          status: 'active',
          source_origin: 'TLC',
          capacity: 6,
          hourly_rate: 12000,
          overnight_fee: 3000,
          overnight_cost: 0,
        },
        {
          id: 2,
          name: 'Fallback Jet B',
          category: 'Light Jet',
          status: 'active',
          source_origin: 'TLC',
          capacity: 6,
          hourly_rate: 12000,
          overnight_fee: 0,
          overnight_cost: 0,
        },
      ],
    })

    await expect(
      searchClientFlights({
        trip_type: 'round_trip',
        passengers: 4,
        overnight_nights: 2,
        days: 2,
        legs: [
          {
            origin: 'TLC',
            destination: 'CUN',
            date: '2026-06-20',
            time: '09:00',
          },
          {
            origin: 'CUN',
            destination: 'TLC',
            date: '2026-06-22',
            time: '12:00',
          },
        ],
      }),
    ).rejects.toThrow('backend unavailable')

    expect(api.get).not.toHaveBeenCalled()
  })

  it('rejects quotes that do not include the official backend pricing breakdown', async () => {
    api.post.mockResolvedValue({
      matches: [
        {
          id: 'match-without-breakdown',
          aircraft_name: 'Learjet 31A',
          total: 23780,
        },
      ],
    })

    await expect(
      searchClientFlights({
        trip_type: 'one_way',
        passengers: 4,
        legs: [
          {
            origin: 'TLC',
            destination: 'CUN',
            date: '2026-06-20',
            time: '09:00',
          },
        ],
      }),
    ).rejects.toThrow('pricing_breakdown oficial')
  })
})

describe('client payment payload hardening', () => {
  it('does not send final-state fields when confirming a trip payment', async () => {
    api.post.mockResolvedValueOnce({
      reservation: {
        id: 'res-1',
        flight_request_id: 'fr-1',
        payment_status: 'paid',
      },
    })

    await markClientTripPaymentConfirmed('res-1', {
      flight_request_id: 'fr-1',
      payment_intent_id: 'pi_test_123',
      brand: 'visa',
    })

    const [, body] = api.post.mock.calls[0]

    expect(body).toMatchObject({
      reservation_id: 'res-1',
      flight_request_id: 'fr-1',
      payment_intent_id: 'pi_test_123',
      brand: 'visa',
    })
    expect(body.status).toBeUndefined()
    expect(body.payment_status).toBeUndefined()
    expect(body.booking_status).toBeUndefined()
    expect(body.payment_order).toBeUndefined()
    expect(body.confirmed).toBeUndefined()
    expect(body.paid).toBeUndefined()
    expect(body.approved).toBeUndefined()
  })

  it('does not send local price or workflow fields for assisted payment registration', async () => {
    api.patch.mockResolvedValueOnce({
      reservation: {
        id: 'res-1',
        flight_request_id: 'fr-1',
      },
    })

    await saveClientAssistedPayment('res-1', {
      flight_request_id: 'fr-1',
      contact_email: 'cliente@test.dev',
      total_amount: 15000,
      payment_order: { status: 'pending_manual_payment' },
    })

    const [, body] = api.patch.mock.calls[0]

    expect(body).toMatchObject({
      reservation_id: 'res-1',
      flight_request_id: 'fr-1',
      payment_method: 'assisted_cash',
      contact_email: 'cliente@test.dev',
    })
    expect(body.status).toBeUndefined()
    expect(body.payment_status).toBeUndefined()
    expect(body.booking_status).toBeUndefined()
    expect(body.payment_order).toBeUndefined()
    expect(body.total_amount).toBeUndefined()
    expect(body.flight_cost).toBeUndefined()
    expect(body.administrative_fee).toBeUndefined()
  })

  it('does not append final-state fields when uploading payment proof', async () => {
    const proof = new File(['proof'], 'proof.pdf', { type: 'application/pdf' })

    api.postForm.mockResolvedValueOnce({
      reservation: {
        id: 'res-1',
        flight_request_id: 'fr-1',
      },
    })

    await uploadClientPaymentProof(
      'res-1',
      {
        flight_request_id: 'fr-1',
        contact_email: 'cliente@test.dev',
      },
      proof,
    )

    const [, formData] = api.postForm.mock.calls[0]

    expect(formData.get('reservation_id')).toBe('res-1')
    expect(formData.get('flight_request_id')).toBe('fr-1')
    expect(formData.get('contact_email')).toBe('cliente@test.dev')
    expect(formData.get('status')).toBeNull()
    expect(formData.get('payment_status')).toBeNull()
    expect(formData.get('booking_status')).toBeNull()
    expect(formData.get('payment_order')).toBeNull()
  })
})

describe('deriveClientWorkflowStatus', () => {
  it('keeps new reservations waiting on provider response when only the selected quote is stored', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 89,
        provider_id: 14,
        aircraft_id: 91,
        match_id: 'match-91',
      }),
    ).toBe('provider_pending')
  })

  it('keeps backend assignments as provider pending until there is a real acceptance signal', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 89,
        assigned_provider_id: 14,
        assigned_aircraft_id: 91,
      }),
    ).toBe('provider_pending')
  })

  it('keeps operador_asignado as provider pending while the provider reply is still outstanding', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 91,
        status: 'operador_asignado',
        assigned_provider_id: 2,
        assigned_aircraft_id: 17,
        matched_options: [{ id: 449, aircraft_id: 13, status: 'pending' }],
      }),
    ).toBe('provider_pending')
  })

  it('marks provider accepted when the backend includes an accepted match', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 92,
        matched_options: [{ id: 501, aircraft_id: 17, status: 'accepted' }],
      }),
    ).toBe('provider_accepted')
  })

  it('treats generic confirmed statuses as provider pending until there is a real acceptance signal', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 90,
        status: 'confirmada',
        provider_id: 22,
        aircraft_id: 7,
        match_id: 'match-7',
      }),
    ).toBe('provider_pending')
  })

  it('prioritizes signed contract and pending payment over an outdated provider workflow', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 111,
        workflow_status: 'proveedor aceptado',
        contract_status: 'signed',
        payment_status: 'Pendiente de pago',
      }),
    ).toBe('payment_pending')
  })

  it('prioritizes paid status over an outdated provider workflow', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 112,
        workflow_status: 'proveedor aceptado',
        contract_status: 'signed',
        payment_status: 'Pagado',
      }),
    ).toBe('payment_confirmed')
  })

  it('prioritizes paid status over an outdated payment pending workflow', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 1121,
        workflow_status: 'pago pendiente',
        contract_status: 'signed',
        payment_status: 'Pagado',
      }),
    ).toBe('payment_confirmed')
  })

  it('uses nested reservation payments when the top-level workflow is stale', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 113,
        workflow_status: 'reserva solicitada',
        reservation: {
          status: 'pending_payment',
          contract: { status: 'generated' },
          payments: [{ status: 'paid', paid_at: '2026-05-21T21:11:31.000000Z' }],
        },
      }),
    ).toBe('payment_confirmed')
  })

  it('respects an explicit admin workflow in spanish even if payment is already paid', () => {
    expect(
      deriveClientWorkflowStatus({
        id: 114,
        workflow_status: 'contrato pendiente',
        contract_status: 'generated',
        payment_status: 'Pagado',
      }),
    ).toBe('contrato pendiente')
  })
})

describe('resolveWorkflowState', () => {
  it('keeps payment_confirmed out of the generic payment_pending matcher', () => {
    expect(resolveWorkflowState('payment_confirmed').id).toBe('payment_confirmed')
    expect(resolveWorkflowState('payment_confirmed').label).toBe('Pago confirmado')
  })

  it('maps pending_payment from the backend to the shared payment_pending step', () => {
    expect(resolveWorkflowState('pending_payment').id).toBe('payment_pending')
    expect(resolveWorkflowState('pending_payment').label).toBe('Pago pendiente')
  })

  it('labels provider_accepted as respuesta proveedor for client-facing workflow copy', () => {
    expect(resolveWorkflowState('accepted').id).toBe('provider_accepted')
    expect(resolveWorkflowState('accepted').label).toBe('Respuesta proveedor')
  })
})

describe('resolveSharedWorkflowStatus', () => {
  it('keeps waiting_provider requests out of contract_pending until the provider accepts', () => {
    expect(
      resolveSharedWorkflowStatus({
        id: 110,
        status: 'waiting_provider',
        workflow_status: 'contract_pending',
        provider_status: 'pending',
        contract_status: 'generated',
        operation_id: 9000,
      }),
    ).toBe('provider_pending')
  })

  it('moves the shared flow to contract_pending when provider accepted but contract generation already started', () => {
    expect(
      resolveSharedWorkflowStatus({
        id: 111,
        status: 'accepted',
        workflow_status: 'proveedor aceptado',
        contract_status: 'generated',
        payment_status: 'pending',
        operation_id: 9001,
        assigned_provider_id: 15,
        assigned_aircraft_id: 31,
      }),
    ).toBe('contract_pending')
  })

  it('keeps admin, client and provider on payment_pending when contract is signed and payment remains open', () => {
    expect(
      resolveSharedWorkflowStatus({
        id: 112,
        status: 'accepted',
        workflow_status: 'proveedor aceptado',
        contract_status: 'signed',
        payment_status: 'pending',
        operation_id: 9002,
      }),
    ).toBe('payment_pending')
  })

  it('honors a server-verified TEST workflow confirmation without treating it as commercial payment', () => {
    expect(
      resolveSharedWorkflowStatus({
        id: 114,
        status: 'payment_confirmed',
        workflow_status: 'payment_confirmed',
        payment_status: 'pending',
        payment_mode: 'test',
        payment_state: 'test_simulation_completed',
        payment_completed: true,
        commercial_settlement: false,
      }),
    ).toBe('payment_confirmed')
  })

  it('keeps tracking_live when operational signals already exist even if payment data is what the backend exposes', () => {
    expect(
      resolveSharedWorkflowStatus({
        id: 113,
        status: 'payment_confirmed',
        contract_status: 'signed',
        payment_status: 'Pagado',
        operation_id: 9003,
        crew_id: 41,
        crew_name: 'Valeria Garcia Ramirez',
        briefing_time: '15:00',
      }),
    ).toBe('tracking_live')
  })
})

describe('resolveMostAdvancedWorkflowValue', () => {
  it('prefers contract_pending over an outdated provider accepted workflow', () => {
    expect(resolveMostAdvancedWorkflowValue('proveedor aceptado', 'contract_pending')).toBe(
      'contract_pending',
    )
  })

  it('keeps terminal states over older derived stages', () => {
    expect(resolveMostAdvancedWorkflowValue('rejected', 'contract_pending')).toBe('rejected')
  })
})

describe('normalizeTrip', () => {
  it('keeps an explicit workflow_status even when reservation payment data suggests a later stage', () => {
    const trip = normalizeTrip({
      id: 115,
      workflow_status: 'vuelo confirmado',
      status: 'pending_payment',
      payment_status: 'Pagado',
      contract_status: 'signed',
    })

    expect(trip.explicit_workflow_status).toBe('vuelo confirmado')
    expect(trip.workflow_status).toBe('vuelo confirmado')
  })

  it('maps accepted request status to respuesta proveedor when normalizing client trips', () => {
    const trip = normalizeTrip({
      id: 116,
      status: 'accepted',
    })

    expect(trip.workflow_status).toBe('provider_accepted')
    expect(resolveWorkflowState(trip.workflow_status).label).toBe('Respuesta proveedor')
  })

  it('preserves the confirmed contract amount for the client contract view', () => {
    const trip = normalizeTrip({
      id: 91,
      origin: 'TLC',
      destination: 'CUN',
      departure_datetime: '2026-05-19T09:00:00',
      final_price: 12500,
      base_price: 11000,
      assigned_aircraft_model: 'GULFSTREAM G200',
      matched_options: [{ id: 501, status: 'accepted' }],
    })

    expect(trip.final_price).toBe(12500)
    expect(trip.base_price).toBe(11000)
    expect(trip.formatted_final_price).toContain('12,500')
    expect(trip.estimated_total).toContain('12,500')
    expect(trip.pricing_context).toBe(null)
  })

  it('normalizes currency-formatted totals so the contract can still show the price', () => {
    const trip = normalizeTrip({
      id: 94,
      origin: 'TLC',
      destination: 'CUN',
      departure_datetime: '2026-05-19T09:00:00',
      estimated_total: '$12,500 USD',
      base_price: '$11,000 USD',
    })

    expect(trip.final_price).toBe(12500)
    expect(trip.formatted_final_price).toContain('12,500')
    expect(trip.base_price).toBe(11000)
  })

  it('prefers the exact reserved match and snapshot aircraft over unrelated matched options', () => {
    const trip = normalizeTrip({
      id: 92,
      origin: 'MMTO',
      destination: 'MMUN',
      departure_datetime: '2026-05-19T09:00:00',
      aircraft_model: 'GULFSTREAM G200',
      match_id: 'match-g200',
      aircraft_snapshot: {
        aircraft: 'GULFSTREAM G200',
        model: 'GULFSTREAM G200',
        category: 'Mid Jet',
        capacity: 10,
        main_image: 'https://example.com/g200.png',
        amenities: ['Cabina', 'Asientos'],
      },
      matched_options: [
        {
          id: 'match-kingair',
          aircraft_id: 21,
          status: 'pending',
          aircraft: {
            model: 'KING AIR C90GT',
            category: 'Turboprop',
            capacity: 6,
            main_image: 'https://example.com/kingair.png',
            amenities: ['Cabina'],
          },
        },
        {
          id: 'match-g200',
          aircraft_id: 17,
          status: 'pending',
          aircraft: {
            model: 'GULFSTREAM G200',
            category: 'Mid Jet',
            capacity: 10,
            main_image: 'https://example.com/g200-match.png',
            amenities: ['Cabina', 'Asientos', 'Amenidades'],
          },
        },
      ],
    })

    expect(trip.aircraft).toBe('GULFSTREAM G200')
    expect(trip.aircraft_category).toBe('Mid Jet')
    expect(trip.aircraft_capacity).toBe(10)
    expect(trip.aircraft_image).toBe('https://example.com/g200.png')
    expect(trip.amenities).toEqual(['Cabina', 'Asientos'])
  })

  it('resolves aircraft images from alternative backend fields used in visibility payloads', () => {
    const trip = normalizeTrip({
      id: 95,
      origin: 'MMTO',
      destination: 'MMSD',
      departure_datetime: '2026-05-19T09:00:00',
      aircraft_model: 'HAWKER 800XPI',
      visibility_payload: {
        aircraft: {
          model: 'HAWKER 800XPI',
          main_image_url: 'https://example.com/hawker-main.png',
        },
      },
    })

    expect(trip.aircraft).toBe('HAWKER 800XPI')
    expect(trip.aircraft_image).toBe('https://example.com/hawker-main.png')
  })

  it('keeps pricing context and aircraft snapshot so the contract can render the stored total', () => {
    const trip = normalizeTrip({
      id: 93,
      origin: 'MMTO',
      destination: 'MMUN',
      departure_datetime: '2026-05-19T09:00:00',
      pricing_context: {
        total: 15400,
        final_price: 15400,
      },
      aircraft_snapshot: {
        model: 'GULFSTREAM G200',
        total: 15400,
        final_price: 15400,
      },
    })

    expect(trip.pricing_context).toEqual({
      total: 15400,
      final_price: 15400,
    })
    expect(trip.aircraft_snapshot).toEqual({
      model: 'GULFSTREAM G200',
      total: 15400,
      final_price: 15400,
    })
  })

  it('falls back to pricing context totals when the reservation total is only stored there', () => {
    const trip = normalizeTrip({
      id: 95,
      origin: 'MMTO',
      destination: 'MMUN',
      departure_datetime: '2026-05-19T09:00:00',
      pricing_context: {
        total: '$15,400 USD',
      },
    })

    expect(trip.final_price).toBe(15400)
    expect(trip.formatted_final_price).toContain('15,400')
  })

  it('derives leg date and time from departure_datetime when the backend omits split fields', () => {
    const trip = normalizeTrip({
      id: 29,
      origin: 'MMTO',
      destination: 'MMMM',
      departure_datetime: '2026-07-22T11:00:00Z',
      legs: [
        {
          id: 1,
          origin: 'MMTO',
          destination: 'MMMM',
          departure_datetime: '2026-07-22 11:00:00',
        },
      ],
      requirements: [
        {
          id: 2,
          origin: 'MMTO',
          destination: 'MMMM',
          departure_datetime: '2026-07-22 11:00:00',
        },
      ],
    })

    expect(trip.legs[0].date).toBe('2026-07-22')
    expect(trip.legs[0].time).toBe('11:00')
    expect(trip.requirements[0].date).toBe('2026-07-22')
    expect(trip.requirements[0].time).toBe('11:00')
  })
})

describe('getClientFlightBrief', () => {
  it('uses the flight request endpoint and unwraps the brief payload', async () => {
    api.get.mockResolvedValue({
      flight_brief: {
        visible: true,
        flight_request_id: 'fr-1',
      },
    })

    await expect(getClientFlightBrief('fr-1')).resolves.toEqual({
      visible: true,
      flight_request_id: 'fr-1',
    })
    expect(api.get).toHaveBeenCalledWith('/client/flight-requests/fr-1/flight-brief', {
      timeoutMs: undefined,
    })
  })
})

describe('getClientTrips', () => {
  it('prefers the richer flight-requests endpoint before the legacy historial payload', async () => {
    api.get.mockImplementation(async (path) => {
      if (path === '/client/flight-requests') {
        return {
          flight_requests: [
            {
              id: 157,
              aircraft_model: 'LEARJET 31A',
              aircraft_image: 'https://example.com/learjet-31a.png',
              status: 'reserved',
              workflow_status: 'vuelo confirmado',
            },
          ],
        }
      }

      if (path === '/cliente/historial') {
        return {
          reservations: [
            {
              id: 24,
              flight_request_id: 157,
              aircraft: 'LEARJET 31A',
              status: 'confirmed',
            },
          ],
        }
      }

      throw new Error(`Unexpected path: ${path}`)
    })

    const trips = await getClientTrips()

    expect(api.get).toHaveBeenCalledWith('/client/flight-requests', expect.any(Object))
    expect(trips).toHaveLength(1)
    expect(trips[0].aircraft_image).toBe('https://example.com/learjet-31a.png')
  })

  it('prefers the freshest reservation workflow when the request payload is stale', async () => {
    api.get.mockResolvedValue({
      reservations: [
        {
          id: 2,
          flight_request_id: 111,
          workflow_status: 'contrato pendiente',
          updated_at: '2026-05-21T23:57:00.000Z',
          contract_status: 'generated',
        },
      ],
      flight_requests: [
        {
          id: 111,
          workflow_status: 'proveedor aceptado',
          updated_at: '2026-05-21T23:40:00.000Z',
        },
      ],
    })

    const trips = await getClientTrips()

    expect(trips).toHaveLength(1)
    expect(trips[0].workflow_status).toBe('contrato pendiente')
    expect(resolveWorkflowState(trips[0].workflow_status).id).toBe('contract_pending')
  })

  it('merges historial reservations when the contract flow explicitly requires reservation context', async () => {
    api.get.mockImplementation(async (path) => {
      if (path === '/client/flight-requests') {
        return {
          flight_requests: [
            {
              id: 161,
              aircraft_model: 'LEARJET 31A',
              workflow_status: 'proveedor aceptado',
            },
          ],
        }
      }

      if (path === '/cliente/historial') {
        return {
          reservation: {
            id: 25,
            flight_request_id: 161,
            aircraft: 'LEARJET 31A',
            status: 'pending_payment',
            contract_status: 'generated',
          },
        }
      }

      throw new Error(`Unexpected path: ${path}`)
    })

    const trips = await getClientTrips({ requireReservations: true })

    expect(api.get).toHaveBeenCalledWith('/client/flight-requests', expect.any(Object))
    expect(api.get).toHaveBeenCalledWith('/cliente/historial', expect.any(Object))
    expect(trips).toHaveLength(1)
    expect(trips[0].id).toBe('25')
    expect(trips[0].flight_request_id).toBe('161')
    expect(trips[0].is_reservation).toBe(true)
  })
})

describe('markClientTripReadyForPayment', () => {
  it('sends only backend-owned identifiers when signing the contract', async () => {
    api.post.mockResolvedValue({
      reservation: {
        id: 2,
        flight_request_id: 111,
        status: 'pending_payment',
        workflow_status: 'pago pendiente',
        contract_status: 'signed',
        payment_status: 'pending',
      },
    })

    const trip = await markClientTripReadyForPayment(2, {
      reservation_id: 2,
      flight_request_id: 111,
      contract_snapshot: {},
      signature: { data_url: 'data:image/png;base64,firma' },
    })

    expect(api.post).toHaveBeenCalledWith(
      '/cliente/reservas/2/contrato/firmar',
      expect.objectContaining({
        reservation_id: '2',
        flight_request_id: '111',
        reservation: '2',
        booking_id: '2',
        signature: { data_url: 'data:image/png;base64,firma' },
      }),
      {},
    )
    expect(api.post.mock.calls[0][1].status).toBeUndefined()
    expect(api.post.mock.calls[0][1].workflow_status).toBeUndefined()
    expect(api.post.mock.calls[0][1].contract_status).toBeUndefined()
    expect(api.post.mock.calls[0][1].payment_status).toBeUndefined()
    expect(resolveWorkflowState(trip.status).id).toBe('payment_pending')
  })

  it('surfaces the signing error instead of pretending the reservation advanced', async () => {
    const error = new Error('SQLSTATE[23514]: Check violation')
    error.status = 500
    error.payload = { message: 'SQLSTATE[23514]: Check violation' }
    api.post.mockRejectedValue(error)

    await expect(
      markClientTripReadyForPayment(2, {
        reservation_id: 2,
        contract_snapshot: {},
        signature: { data_url: 'data:image/png;base64,firma' },
      }),
    ).rejects.toThrow('SQLSTATE[23514]: Check violation')
  })
})
