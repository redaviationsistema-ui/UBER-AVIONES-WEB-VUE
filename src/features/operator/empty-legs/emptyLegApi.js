import { api } from '../../../lib/api'

const endpoint = '/operator/empty-legs'
const singleAttempt = { retryOtherBackends: false }
let timezoneCatalogRequest

export const emptyLegApi = {
  async list(page, status = 'all') {
    return (await api.get(endpoint, { query: { page, status } })).empty_legs
  },
  async detail(id) {
    return (await api.get(`${endpoint}/${id}`)).empty_leg
  },
  async testInventory(signal) {
    return (await api.get(`${endpoint}/test-inventory`, { signal })).test_inventory
  },
  async providerCapabilities(signal) {
    return (await api.get(`${endpoint}/provider-capabilities`, { signal })).provider_capabilities
  },
  bookings(id, page, signal) {
    return api.get(`${endpoint}/${id}/bookings`, { query: { page }, signal })
  },
  booking(id, signal) {
    return api.get(`/operator/empty-leg-bookings/${id}`, { signal })
  },
  bookingContract(id, signal) {
    return api.get(`/operator/empty-leg-bookings/${id}/contract`, { signal })
  },
  bookingCancellation(id, signal) {
    return api.get(`/operator/empty-leg-bookings/${id}/cancellation`, { signal })
  },
  financialSummary(legId, signal) {
    return api.get(
      legId
        ? `/operator/empty-legs/${encodeURIComponent(legId)}/financial-summary`
        : '/operator/empty-legs/financial-summary',
      { signal },
    )
  },
  bookingPayments(id, signal) {
    return api.get(`/operator/empty-leg-bookings/${id}/payments`, { signal })
  },
  bookingRefunds(id, signal) {
    return api.get(`/operator/empty-leg-bookings/${id}/refunds`, { signal })
  },
  async save(fields, id, options = {}) {
    const requestOptions = { ...singleAttempt, ...options }
    const result = id
      ? await api.patch(`${endpoint}/${id}`, fields, requestOptions)
      : await api.post(endpoint, fields, requestOptions)
    if (id) return result.empty_leg
    return {
      ...result.empty_leg,
      financial_scope: result.financial_scope,
      test_inventory: result.test_inventory,
    }
  },
  async transition(id, action, reason) {
    return (
      await api.post(
        `${endpoint}/${id}/${action}`,
        action === 'cancel' ? { reason } : {},
        singleAttempt,
      )
    ).empty_leg
  },
  async archive(id) {
    return (await api.post(`${endpoint}/${id}/archive`, {}, singleAttempt)).empty_leg
  },
  async restore(id) {
    return (await api.post(`${endpoint}/${id}/restore`, {}, singleAttempt)).empty_leg
  },
  async deleteDraft(id) {
    return api.delete(`${endpoint}/${id}`, singleAttempt)
  },
  async permanentlyDelete(id, confirmation) {
    return api.delete(`${endpoint}/${id}/permanent`, {
      ...singleAttempt,
      body: { confirmation },
    })
  },
  async fleet() {
    const aircraft = []
    let page = 1
    let lastPage
    do {
      const result = await api.get('/operator/aircraft', { query: { page, per_page: 50 } })
      aircraft.push(
        ...result.aircraft.map((aircraft) => ({
          id: aircraft.id,
          manufacturer: aircraft.manufacturer || '',
          model: aircraft.model,
          registration: aircraft.registration,
          capacity: aircraft.capacity,
          category: aircraft.category || '',
          range_km: aircraft.range_km ?? null,
          speed_kmh: aircraft.speed_kmh ?? null,
          images: (Array.isArray(aircraft.images) ? aircraft.images : [])
            .filter((image) => image.visible_to_client === true && image.image_url)
            .map((image) => ({
              image_url: image.image_url,
              is_main: Boolean(image.is_main),
            })),
        })),
      )
      lastPage = result.meta.last_page
      page += 1
    } while (page <= lastPage)
    return aircraft
  },
  financialEnvironment(id, signal) {
    return api.get(`/proveedor/aeronaves/${encodeURIComponent(id)}/financial-environment`, { signal })
  },
  async aircraftStatus(id) {
    const { aircraft } = await api.get(`/operator/aircraft/${id}`)
    return { approved: aircraft.approved, operationalStatus: aircraft.operational_status_label }
  },
  async airportZones() {
    const { airports } = await api.get('/public/airports')
    const zones = new Map()
    const citiesByTimezone = new Map()
    for (const airport of airports) {
      zones.set(airport.id, airport.timezone)
      if (
        airport.timezone &&
        (airport.city || airport.name) &&
        !citiesByTimezone.has(airport.timezone)
      ) {
        citiesByTimezone.set(airport.timezone, {
          city: airport.city || airport.name,
          country: airport.country || '',
        })
      }
    }
    zones.citiesByTimezone = citiesByTimezone
    return zones
  },
  async timezones() {
    if (!timezoneCatalogRequest) {
      timezoneCatalogRequest = api
        .get('/public/timezones')
        .then(({ timezones }) => timezones)
        .catch((error) => {
          timezoneCatalogRequest = null
          throw error
        })
    }
    return timezoneCatalogRequest
  },
}

export function createEmptyLegIdempotencyKey() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    `empty-leg-${Date.now()}-${Math.random().toString(36).slice(2, 14)}`
  )
}

export function errorMessage(error) {
  const status = Number(error?.status)
  if (status === 401) return 'Tu sesión terminó. Inicia sesión nuevamente.'
  if (status === 403 && error.payload?.message === 'Origin not allowed.') {
    return 'El servidor rechazó el origen del portal. Verifica la configuración de conexión.'
  }
  if (status === 403) return 'Solo un proveedor aprobado puede acceder a Empty Legs.'
  if (status === 404) return 'Este vuelo ya no está disponible o no tienes acceso a él.'
  if (status === 409 || status === 422)
    return error.message || 'Revisa los datos e intenta de nuevo.'
  if (!status) return 'No se pudo conectar con el servidor. Verifica tu conexión.'
  return 'El servidor no pudo completar la operación. Intenta más tarde.'
}
