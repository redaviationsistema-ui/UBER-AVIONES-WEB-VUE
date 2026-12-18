import { airportName, amount, flightDate } from '../../admin/empty-legs/adminEmptyLegDisplay'

export const statuses = {
  held: 'Apartado vigente',
  expired: 'Vencido',
  cancelled: 'Cancelado',
  confirmed: 'Confirmado',
  completed: 'Completado',
}

export const rescheduleStatusLabels = {
  proposed: 'Pendiente',
  accepted: 'Aceptado',
  rejected: 'Rechazado',
}

export function validId(value) {
  return /^[1-9]\d*$/.test(String(value)) && Number.isSafeInteger(Number(value))
}

export function instant(value) {
  return typeof value === 'string' && /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? Date.parse(value) : NaN
}

export function effectiveStatus(booking, now) {
  if (booking.status === 'held' && instant(booking.expires_at) <= now) return 'expired'
  return Object.hasOwn(statuses, booking.status) ? booking.status : 'unknown'
}

export function bookingFacts(booking) {
  return [
    ['Precio unitario pactado', amount(booking.unit_price_minor, booking.currency)],
    ['Total pactado', amount(booking.total_minor, booking.currency)],
    ['Anticipo requerido', amount(booking.deposit_minor, booking.currency)],
    [
      'Porcentaje de anticipo',
      Number.isInteger(booking.deposit_percent) ? booking.deposit_percent + '%' : '—',
    ],
    ['Saldo tras cubrir el anticipo', amount(booking.balance_minor, booking.currency)],
  ]
}

export function itinerary(leg) {
  if (!leg?.origin_airport && !leg?.destination_airport) return '—'
  return airportName(leg.origin_airport) + ' → ' + airportName(leg.destination_airport)
}

export const recordDate = (value) => flightDate(value, 'UTC')

export function bookingError(error, admin, detail = false) {
  switch (Number(error?.status) || 0) {
    case 401:
      return 'Tu sesión terminó. Inicia sesión nuevamente.'
    case 403:
      return admin
        ? 'Tu cuenta no tiene acceso administrativo a estas reservaciones.'
        : 'Solo el proveedor aprobado y propietario puede consultar estas reservaciones.'
    case 404:
      return detail
        ? 'No se encontró la reservación o está fuera del alcance de tu cuenta.'
        : 'El endpoint de reservaciones no está disponible o el vuelo no existe.'
    case 409:
      return 'La información cambió. Actualiza la consulta.'
    case 422:
      return 'Revisa los filtros o datos de búsqueda e inténtalo de nuevo.'
    case 429:
      return 'Hay demasiadas solicitudes. Espera un momento antes de reintentar.'
    case 503:
      return 'La consulta de apartados no está disponible en este momento.'
    case 500:
      return 'El servidor reportó un error interno al consultar la información financiera. Puedes reintentar.'
    case 0:
      if (
        error?.name === 'TimeoutError' ||
        /timeout|tiempo de espera|tardó demasiado/i.test(error?.message || '')
      )
        return 'La consulta tardó demasiado. Puedes reintentar.'
      return 'No se pudo consultar el servidor. Verifica tu conexión.'
    default:
      return 'El servidor no pudo completar la consulta. Puedes reintentar.'
  }
}

const filterKeys = ['status', 'provider_id', 'publication_id', 'created_from', 'created_to']

export function bookingFilters(source) {
  return Object.fromEntries(
    filterKeys.flatMap((key) =>
      typeof source[key] === 'string' && source[key].trim() ? [[key, source[key].trim()]] : [],
    ),
  )
}

export function validateFilters(filters) {
  if (filters.status && !Object.hasOwn(statuses, filters.status))
    return 'Selecciona un estado válido.'
  if (['provider_id', 'publication_id'].some((key) => filters[key] && !validId(filters[key]))) {
    return 'Los identificadores deben ser números enteros positivos.'
  }
  if (
    ['created_from', 'created_to'].some((key) => {
      const value = filters[key]
      if (!value) return false
      const time = instant(value + 'T00:00:00Z')
      return (
        !/^\d{4}-\d\d-\d\d$/.test(value) ||
        !Number.isFinite(time) ||
        new Date(time).toISOString().slice(0, 10) !== value
      )
    })
  )
    return 'Ingresa fechas válidas.'
  if (filters.created_from && filters.created_to && filters.created_from > filters.created_to) {
    return 'La fecha final debe ser igual o posterior a la inicial.'
  }
  return ''
}
