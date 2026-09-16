function normalizeAircraftStatusToken(value = '') {
  return String(value ?? '')
    .trim()
    .toLowerCase()
}

export function resolveAircraftOperationalStatus(item = {}) {
  const activationState =
    item?.activation && typeof item.activation === 'object'
      ? item.activation
      : item?.aircraft_state?.activation && typeof item.aircraft_state.activation === 'object'
        ? item.aircraft_state.activation
        : item?.aircraftState?.activation && typeof item.aircraftState.activation === 'object'
          ? item.aircraftState.activation
          : null

  const baseStatus = normalizeAircraftStatusToken(
    item?.status ?? item?.aircraft_status ?? item?.aircraftStatus ?? item?.state ?? '',
  )
  const fallbackCandidates = [
    item?.operationalStatus,
    item?.operational_status,
    activationState?.operational_status,
    activationState?.status,
    item?.availability,
    item?.availability_status,
  ]
    .map((value) => normalizeAircraftStatusToken(value))
    .filter(Boolean)

  const reviewStatus = normalizeAircraftStatusToken(
    item?.reviewStatus ||
      item?.review_status ||
      item?.validationStatus ||
      item?.validation_status ||
      item?.approvalStatus ||
      item?.approval_status,
  )
  const commercialStatus = normalizeAircraftStatusToken(
    item?.commercialStatus || item?.commercial_status || activationState?.commercial_status,
  )
  if (
    [
      'active',
      'activa',
      'activo',
      'trial_active',
      'approved',
      'aprobada',
      'available',
      'disponible',
    ].includes(baseStatus)
  )
    return 'active'
  if (baseStatus === 'hidden' || baseStatus === 'archived') return 'hidden'
  if (
    baseStatus.includes('block') ||
    baseStatus.includes('suspend') ||
    ['bloqueada', 'bloqueado', 'suspendida', 'suspendido'].includes(baseStatus)
  )
    return 'blocked'
  if (['maintenance', 'mantenimiento'].includes(baseStatus)) return 'maintenance'
  if (
    ['inactive', 'inactiva', 'inactivo', 'disabled', 'deshabilitada', 'deshabilitado'].includes(
      baseStatus,
    )
  )
    return 'inactive'

  if (fallbackCandidates.some((status) => status === 'hidden' || status === 'archived'))
    return 'hidden'
  if (
    [reviewStatus, commercialStatus, ...fallbackCandidates].some((status) =>
      ['under_review', 'pending_review', 'draft', 'submitted', 'review'].includes(status),
    )
  ) {
    return 'under_review'
  }
  if (
    [commercialStatus, ...fallbackCandidates].some(
      (status) => status.includes('block') || status.includes('suspend'),
    )
  ) {
    return 'blocked'
  }

  if (fallbackCandidates.some((status) => ['active', 'activa', 'activo'].includes(status)))
    return 'active'

  return baseStatus || fallbackCandidates[0] || ''
}

export function obtenerEstadoOperativoAeronave(item = {}) {
  const status = resolveAircraftOperationalStatus(item)

  if (status === 'active' || status === 'activa') return 'active'
  if (status === 'hidden' || status === 'archived') return 'hidden'
  if (status === 'blocked') return 'blocked'
  if (status === 'maintenance') return 'maintenance'
  if (['under_review', 'pending_review', 'draft', 'submitted', 'review'].includes(status))
    return 'under_review'
  return 'inactive'
}

export function getAircraftOperationalStatusMeta(item = {}) {
  const code = obtenerEstadoOperativoAeronave(item)

  if (code === 'active') return { code, label: 'Activa', tone: 'success' }
  if (code === 'hidden') return { code, label: 'Oculta', tone: 'info' }
  if (code === 'blocked') return { code, label: 'Bloqueada', tone: 'danger' }
  if (code === 'maintenance') return { code, label: 'Mantenimiento', tone: 'warning' }
  if (code === 'under_review') return { code, label: 'En revision', tone: 'warning' }
  return { code: 'inactive', label: 'Inactiva', tone: 'warning' }
}

export function isAircraftOperationallyActive(item = {}) {
  return obtenerEstadoOperativoAeronave(item) === 'active'
}

export function getAircraftOperationalTabKey(item = {}) {
  const code = obtenerEstadoOperativoAeronave(item)

  if (code === 'under_review') return 'review'
  if (code === 'blocked' || code === 'maintenance') return 'inactive'
  return code
}

export function aircraftMatchesOperationalTab(item = {}, tabId = 'all') {
  if (tabId === 'all') return true
  return (
    getAircraftOperationalTabKey(item) ===
    String(tabId || '')
      .trim()
      .toLowerCase()
  )
}

export function countAircraftByOperationalTab(collection = [], tabId = 'all') {
  return collection.filter((item) => aircraftMatchesOperationalTab(item, tabId)).length
}
