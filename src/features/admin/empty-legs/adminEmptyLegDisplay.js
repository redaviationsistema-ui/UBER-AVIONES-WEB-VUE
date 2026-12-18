import {
  airportLabel,
  dateLabel,
  money,
  toWallTime,
  validZone,
} from '../../operator/empty-legs/emptyLegFields'

function instantMs(value) {
  return typeof value === 'string' && /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? Date.parse(value) : NaN
}

export function flightDate(value, zone) {
  return Number.isFinite(instantMs(value)) ? dateLabel(value, zone) : '—'
}

export function flightDay(value, zone) {
  return Number.isFinite(instantMs(value))
    ? toWallTime(value, validZone(zone) || 'UTC').slice(0, 10)
    : ''
}

export function airportName(airport) {
  return airportLabel(airport) || '—'
}

export function deadlineExpired(leg, now) {
  return instantMs(leg.publication?.booking_deadline_at) <= now
}

export function inventorySummary(publication) {
  const seats = publication?.available_seats
  const countKnown = Number.isInteger(seats) && seats >= 0
  const count = countKnown ? `${seats} disponibles` : null
  switch (publication?.availability_status) {
    case 'available': return count || 'Disponibilidad no confirmada'
    case 'sold_out': return 'Agotado'
    case 'bookings_disabled': return count ? `${count} · Apartados no habilitados` : 'Apartados no habilitados'
    case 'booking_unavailable': return count ? `${count} · Reservaciones no disponibles` : 'Reservaciones no disponibles'
    case 'closed': return 'Reservaciones cerradas'
    case 'cancelled': return 'Cancelado'
    case 'off_sale': return 'Fuera de venta'
    case 'unknown': return 'Disponibilidad no confirmada'
  }
  if (!countKnown) return 'Disponibilidad no confirmada'
  if (publication?.can_book === true && seats === 0) return 'Agotado'
  if (publication?.can_book === true) return count
  if (publication?.can_book === false && seats > 0) return `${count} · Apartados no habilitados`
  return 'Disponibilidad no confirmada'
}

export function duration(leg) {
  const minutes = Math.round((instantMs(leg.arrival_at) - instantMs(leg.departure_at)) / 60000)
  return minutes > 0 ? `${Math.floor(minutes / 60)} h ${minutes % 60} min` : '—'
}

export function amount(minor, currency) {
  const validMinor = (Number.isSafeInteger(minor) || typeof minor === 'bigint') && minor >= 0
  return validMinor && /^[A-Z]{3}$/.test(currency || '') ? money(minor, currency) : '—'
}

export function commercialEstimates(publication) {
  const {
    price_per_seat_minor: price,
    deposit_percent: percent,
    offered_seats: seats,
    currency,
  } = publication
  const base = Number.isSafeInteger(price) && price > 0 ? BigInt(price) : null
  return {
    deposit: amount(
      base !== null && Number.isInteger(percent) && percent >= 0 && percent <= 100
        ? (base * BigInt(percent) + 50n) / 100n
        : null,
      currency,
    ),
    potential: amount(
      base !== null && Number.isSafeInteger(seats) && seats > 0 ? base * BigInt(seats) : null,
      currency,
    ),
  }
}

export function providerLabel(id) {
  return id == null ? '—' : `Proveedor #${id}`
}
