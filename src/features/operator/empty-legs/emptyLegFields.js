export const currencies = ['MXN', 'USD']

function fractionDigits(currency) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency }).resolvedOptions()
    .maximumFractionDigits
}

export function toMinor(value, currency) {
  const input = String(value).trim()
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(input)) return null
  const [whole, fraction = ''] = input.replaceAll(',', '').split('.')
  const digits = fractionDigits(currency)
  if (fraction.length > digits) return null
  const minor = Number(whole + fraction.padEnd(digits, '0'))
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null
}

export function fromMinor(minor, currency) {
  const digits = fractionDigits(currency)
  const text = String(minor).padStart(digits + 1, '0')
  return digits ? `${text.slice(0, -digits)}.${text.slice(-digits)}` : text
}

export function money(minor, currency) {
  const number = new Intl.NumberFormat('es-MX', {
    minimumFractionDigits: fractionDigits(currency),
    maximumFractionDigits: fractionDigits(currency),
  })
  return `${number.format(fromMinor(minor, currency))} ${currency}`
}

export function validZone(zone) {
  if (typeof zone !== 'string' || !zone || !/^(UTC|[A-Za-z_+-]+(?:\/[A-Za-z_0-9+-]+)+)$/.test(zone))
    return ''
  try {
    return new Intl.DateTimeFormat('en', { timeZone: zone }).resolvedOptions().timeZone
  } catch {
    return ''
  }
}

function wallFormatter(zone) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
}

function wallAt(instant, formatter) {
  return formatter.format(instant).replace(' ', 'T')
}

export function toWallTime(instant, zone) {
  if (!instant || !validZone(zone)) return ''
  return wallAt(new Date(instant), wallFormatter(zone))
}

export function toUtc(wall, zone) {
  const normalized = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(wall) ? `${wall}:00` : wall
  const localAsUtc = Date.parse(`${normalized}Z`)
  if (!validZone(zone) || !Number.isFinite(localAsUtc)) {
    throw new Error('Selecciona una zona horaria y una fecha válidas.')
  }

  const formatter = wallFormatter(zone)
  const offsets = new Set()
  // Sample on both sides to detect offset changes and reject ambiguous wall times.
  for (const hours of [-36, 0, 36]) {
    const sample = localAsUtc + hours * 3600000
    offsets.add(Date.parse(`${wallAt(sample, formatter)}Z`) - sample)
  }
  const matches = [...offsets]
    .map((offset) => localAsUtc - offset)
    .filter((instant) => wallAt(instant, formatter) === normalized)
  if (matches.length !== 1)
    throw new Error('Hora inexistente o ambigua en esa zona. Elige otra hora.')
  return new Date(matches[0]).toISOString()
}

export function dateLabel(instant, zone, zoneDisplay) {
  if (!instant) return '—'
  const timeZone = validZone(zone) || 'UTC'
  if (zoneDisplay === 'shortOffset') {
    return new Intl.DateTimeFormat('es-MX', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
      timeZoneName: 'shortOffset',
    }).format(new Date(instant))
  }
  return `${new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone,
  }).format(new Date(instant))} · ${timeZone}`
}

export function airportLabel(airport) {
  return [airport?.icao || airport?.iata, airport?.city || airport?.name]
    .filter(Boolean)
    .join(' · ')
}

export const statusLabels = {
  draft: 'Borrador',
  published: 'Publicado',
  paused: 'Pausado',
  cancelled: 'Cancelado',
  expired: 'Vencido',
  completed: 'Completado',
  archived: 'Archivado',
  deleted: 'Eliminado',
}

export const actionsByStatus = {
  draft: ['edit', 'publish', 'cancel'],
  published: ['pause', 'cancel'],
  paused: ['edit', 'publish', 'cancel'],
  cancelled: [],
}
