import { api } from './api'
import { mapAirportPayload, searchFeaturedAirports } from '../utils/airports'

const configuredPath = String(import.meta.env.VITE_AIRPORT_SEARCH_PATH || '').trim()

const candidatePaths = [...new Set([
  configuredPath,
  '/search',
  '/airports/search',
  '/public/airports/search',
].filter(Boolean))]

let resolvedAirportPath = ''
const unavailableAirportPaths = new Set()
const AIRPORT_NETWORK_RETRY_MS = 30000
let airportNetworkRetryAt = 0

function normalizeAirportList(payload, catalogOnly = false) {
  const rawList = payload?.airports || payload?.data || payload?.results || payload?.items || []
  if (!Array.isArray(rawList)) return []

  return rawList
    .filter((airport) => !catalogOnly || airport?.status == null || airport.status === 'active')
    .map(mapAirportPayload)
    .filter((airport) => airport.code || airport.iata || airport.name)
}

function mergeUniqueAirports(primary = [], limit = 6) {
  const seen = new Set()
  const combined = primary.filter((airport) => {
    const key = `${airport.code || ''}-${airport.iata || ''}-${airport.name || ''}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  return combined.slice(0, limit)
}

function isBackendUnavailableError(error) {
  const status = Number(error?.status || 0)
  const message = String(error?.message || '').trim().toLowerCase()

  return (
    status === 0 ||
    message.includes('no fue posible conectar') ||
    message.includes('servicio local') ||
    message.includes('failed to fetch')
  )
}

async function fetchByPath(path, query, limit = 6, catalogOnly = false) {
  const payload = await api.get(path, {
    query: {
      search: query,
      q: query,
      term: query,
      limit,
    },
  })

  return normalizeAirportList(payload, catalogOnly)
}

// Base assignments require IDs from the active backend catalog.
export async function searchCatalogAirports(query, limit = 20) {
  const term = String(query || '').trim()
  if (!term) return []

  const items = await fetchByPath('/airports/search', term, limit, true)
  return items.filter((airport) => Number.isSafeInteger(Number(airport.id)) && Number(airport.id) > 0)
}

export async function searchAirports(query, limit = 6) {
  const trimmedQuery = String(query || '').trim()
  const fallbackItems = searchFeaturedAirports(trimmedQuery, limit)
  const now = Date.now()

  if (!trimmedQuery) {
    return {
      items: fallbackItems,
      source: 'local',
    }
  }

  if (airportNetworkRetryAt > now) {
    return {
      items: fallbackItems,
      source: 'local',
    }
  }

  if (resolvedAirportPath) {
    try {
      const remoteItems = await fetchByPath(resolvedAirportPath, trimmedQuery)
      const mergedItems = mergeUniqueAirports([...remoteItems, ...fallbackItems], limit)
      return {
        items: mergedItems,
        source: remoteItems.length ? 'remote' : 'local',
      }
    } catch (error) {
      if (isBackendUnavailableError(error)) {
        airportNetworkRetryAt = Date.now() + AIRPORT_NETWORK_RETRY_MS
        resolvedAirportPath = ''
        return {
          items: fallbackItems,
          source: 'local',
        }
      }

      if ([404, 405].includes(Number(error?.status))) {
        unavailableAirportPaths.add(resolvedAirportPath)
      }
      resolvedAirportPath = ''
    }
  }

  for (const path of candidatePaths) {
    if (unavailableAirportPaths.has(path)) {
      continue
    }

    try {
      const remoteItems = await fetchByPath(path, trimmedQuery)
      resolvedAirportPath = path
      airportNetworkRetryAt = 0
      const mergedItems = mergeUniqueAirports([...remoteItems, ...fallbackItems], limit)
      return {
        items: mergedItems,
        source: remoteItems.length ? 'remote' : 'local',
      }
    } catch (error) {
      if (isBackendUnavailableError(error)) {
        airportNetworkRetryAt = Date.now() + AIRPORT_NETWORK_RETRY_MS
        resolvedAirportPath = ''
        return {
          items: fallbackItems,
          source: 'local',
        }
      }

      if ([404, 405].includes(Number(error?.status))) {
        unavailableAirportPaths.add(path)
      }
      continue
    }
  }

  return {
    items: fallbackItems,
    source: 'local',
  }
}
