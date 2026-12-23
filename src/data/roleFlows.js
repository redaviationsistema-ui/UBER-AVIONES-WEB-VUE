export const roleBasePaths = {
  client: '/cliente',
  operator: '/operador',
  crew: '/crew',
  admin: '/admin',
}

export const roleSections = {
  client: [
    { id: 'reservar', label: 'Reservar', icon: 'jet' },
    { id: 'viajes', label: 'Mis vuelos', icon: 'calendar' },
    { id: 'perfil', label: 'Perfil', icon: 'account' },
    { id: 'membresia', label: 'Membresia', icon: 'wallet' },
    { id: 'dashboard', label: 'Reservar', icon: 'overview' },
    { id: 'buscar-vuelo', label: 'Reservar', icon: 'jet' },
    { id: 'resultados', label: 'Resultados', icon: 'chart' },
    { id: 'aeronave', label: 'Detalle de reserva', icon: 'jet' },
    { id: 'paquete-vuelo', label: 'Tipo de servicio', icon: 'wallet' },
    { id: 'reserva', label: 'Reservar ahora', icon: 'reservations' },
    { id: 'contrato', label: 'Contrato', icon: 'link' },
    { id: 'pago', label: 'Pago', icon: 'wallet' },
    { id: 'reserva-confirmada', label: 'Confirmacion', icon: 'clipboard' },
    { id: 'historial', label: 'Historial', icon: 'history' },
    { id: 'soporte', label: 'Concierge', icon: 'alert' },
  ],
  operator: [
    { id: 'dashboard', label: 'Centro Operativo', icon: 'overview' },
    { id: 'empresa', label: 'Mi empresa', icon: 'account' },
    { id: 'aeronaves', label: 'Aeronaves', icon: 'jet' },
    { id: 'costos', label: 'Costos base', icon: 'wallet' },
    { id: 'disponibilidad', label: 'Disponibilidad', icon: 'calendar' },
    { id: 'empty-legs', label: 'Empty Legs', icon: 'jet' },
    { id: 'empty-legs-operations', label: 'Operación Empty Legs', icon: 'history', path: '/operador/empty-legs/operacion' },
    { id: 'empty-legs-finanzas', label: 'Finanzas Empty Legs', icon: 'wallet', path: '/operador/empty-legs/finanzas' },
    { id: 'solicitudes', label: 'Solicitudes ', icon: 'clipboard' },
    { id: 'release-provider', label: 'Liberacion', icon: 'clipboard' },
    { id: 'operaciones', label: 'Operaciones', icon: 'jet' },
  /*{ id: 'tripulacion', label: 'Tripulacion', icon: 'crew' },*/ 
    { id: 'incidencias', label: 'Incidencias de sobrecargo', icon: 'alert' },
    { id: 'pagos', label: 'Pagos', icon: 'wallet' },
    { id: 'historial', label: 'Historial', icon: 'history' },
    { id: 'configuracion', label: 'Configuracion', icon: 'grid' },
  ],
  crew: [
    { id: 'dashboard', label: 'Inicio', icon: 'overview' },
    { id: 'disponibilidad', label: 'Disponibilidad', icon: 'calendar', path: '/sobrecargo/disponibilidad' },
    { id: 'asignaciones', label: 'Mi vuelo', icon: 'link' },
    { id: 'perfil', label: 'Cuenta', icon: 'account' },
  ],
  admin: [
    { id: 'ejecutivo', label: 'Dashboard', icon: 'overview' },
    { id: 'importaciones', label: 'Importaciones / Exportaciones', icon: 'clipboard' },
    { id: 'usuarios', label: 'Usuarios y Roles', icon: 'crew' },
    { id: 'clientes', label: 'Clientes', icon: 'account' },
    { id: 'cotizaciones', label: 'Cotizaciones', icon: 'chart' },
    { id: 'proveedores', label: 'Panel de proveedores', icon: 'shield' },
    { id: 'aeronaves', label: 'Aeronaves', icon: 'jet' },
    { id: 'disponibilidad-aeronaves', label: 'Disponibilidad de Aeronaves', icon: 'calendar' },
    { id: 'pagos-proveedor', label: 'Pagos proveedor', icon: 'wallet' },
    { id: 'vuelos', label: 'Vuelos', icon: 'jet' },
    { id: 'sobrecargos', label: 'Directorio de sobrecargos', icon: 'crew', path: '/admin/sobrecargos' },
    { id: 'disponibilidad', label: 'Disponibilidad', icon: 'calendar', path: '/admin/sobrecargos/disponibilidad' },
    { id: 'sobrecargo-operaciones', label: 'Operaciones de sobrecargos', icon: 'link', path: '/admin/sobrecargos/operaciones' },
    { id: 'sobrecargos-en-vuelo', label: 'Sobrecargos en vuelo', icon: 'jet', path: '/admin/sobrecargos/en-vuelo' },
    { id: 'sobrecargos-bitacora', label: 'Bitácora en vuelo', icon: 'history', path: '/admin/sobrecargos/bitacora' },
    { id: 'reservas', label: 'Flujo del cliente', icon: 'reservations' },
    { id: 'empty-legs', label: 'Empty Legs', icon: 'jet', path: '/admin/empty-legs/publicaciones' },
    { id: 'empty-legs-operations', label: 'Operación Empty Legs', icon: 'history', path: '/admin/empty-legs/operacion' },
    { id: 'empty-legs-finanzas', label: 'Finanzas Empty Legs', icon: 'wallet', path: '/admin/empty-legs/finanzas' },
    { id: 'liberaciones', label: 'Liberaciones', icon: 'clipboard' },
    { id: 'suscripciones', label: 'Suscripciones', icon: 'wallet' },
    { id: 'contratos', label: 'Contratos', icon: 'link' },
    { id: 'pagos', label: 'Pagos y Finanzas', icon: 'wallet' },
    { id: 'incidencias', label: 'Incidencias', icon: 'alert', path: '/admin/sobrecargos/incidencias' },
    { id: 'documentos', label: 'Documentos', icon: 'clipboard' },
    { id: 'auditoria', label: 'Auditoria', icon: 'history' },
    { id: 'permisos-financieros', label: 'Configuración financiera', icon: 'wallet', path: '/admin/permisos-financieros' },
    { id: 'reportes', label: 'Reportes', icon: 'chart' },
    { id: 'configuracion', label: 'Configuracion', icon: 'grid' },
  ],
}

export const roleSectionGroups = {
  client: [
    { label: 'Reservar', ids: ['reservar', 'dashboard', 'buscar-vuelo', 'resultados', 'aeronave', 'paquete-vuelo', 'reserva'] },
    { label: 'Mis vuelos', ids: ['viajes', 'contrato', 'pago', 'reserva-confirmada', 'historial', 'soporte'] },
    { label: 'Perfil', ids: ['perfil'] },
    { label: 'Membresia', ids: ['membresia'] },
  ],
  crew: [
    { label: 'Inicio', ids: ['dashboard'] },
    { label: 'Disponibilidad', ids: ['disponibilidad'] },
    { label: 'Mi vuelo', ids: ['asignaciones'] },
    { label: 'Cuenta', ids: ['perfil'] },
  ],
  operator: [
    {
      label: 'Operacion',
      ids: ['aeronaves', 'costos', 'disponibilidad', 'empty-legs', 'empty-legs-operations', 'empty-legs-finanzas', 'release-provider', 'empresa', 'operaciones', 'dashboard', 'solicitudes'],
    },
    { label: 'Coordinacion', ids: ['incidencias'] },
    { label: 'Control', ids: ['pagos', 'historial', 'configuracion'] },
  ],
  admin: [
    { label: 'Cliente y Comercial', ids: ['clientes', 'cotizaciones', 'reservas', 'contratos', 'suscripciones', 'pagos'] },
    {
      label: 'Operacion y Proveedores',
      ids: ['proveedores', 'aeronaves', 'disponibilidad-aeronaves', 'vuelos', 'empty-legs', 'empty-legs-operations', 'empty-legs-finanzas', 'pagos-proveedor', 'liberaciones', 'documentos'],
    },
    { label: 'Sobrecargos', ids: ['sobrecargos', 'disponibilidad', 'sobrecargo-operaciones', 'sobrecargos-en-vuelo', 'sobrecargos-bitacora', 'incidencias'] },
    { label: 'Control Interno', ids: ['ejecutivo', 'importaciones', 'usuarios', 'auditoria', 'permisos-financieros', 'reportes', 'configuracion'] },
  ],
}

export function buildMenuGroups(role, sections = roleSections[role] || []) {
  const groupConfig = roleSectionGroups[role] || []
  const usedIds = new Set()
  const groups = groupConfig
    .map((group) => {
      const items = group.ids
        .map((id) => sections.find((item) => item.id === id))
        .filter(Boolean)

      items.forEach((item) => usedIds.add(item.id))

      return {
        label: group.label,
        items,
      }
    })
    .filter((group) => group.items.length)

  const leftovers = sections.filter((item) => !usedIds.has(item.id))
  if (leftovers.length) {
    groups.push({ label: 'Mas', items: leftovers })
  }

  return groups
}

export function findMenuGroupBySection(
  role,
  section,
  sections = roleSections[role] || [],
  groups = buildMenuGroups(role, sections),
) {
  return groups.find((group) => group.items.some((item) => item.id === section)) || null
}

export function validateRoleSectionsConfig(
  sectionsByRole = roleSections,
  groupsByRole = roleSectionGroups,
) {
  const errors = []

  Object.entries(sectionsByRole).forEach(([role, sections]) => {
    const ids = sections.map((item) => item.id)
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index)

    duplicates.forEach((id) => {
      errors.push(`[${role}] id duplicado: ${id}`)
    })

    const sectionIdSet = new Set(ids)
    const configuredGroupIds = (groupsByRole[role] || []).flatMap((group) => group.ids)

    configuredGroupIds.forEach((id) => {
      if (!sectionIdSet.has(id)) {
        errors.push(`[${role}] grupo referencia una seccion inexistente: ${id}`)
      }
    })
  })

  return {
    valid: errors.length === 0,
    errors,
  }
}

export function resolveSection(role, section) {
  const legacyAliases = {
    client: {
      dashboard: 'reservar',
      'buscar-vuelo': 'reservar',
      'mis-vuelos': 'viajes',
      vip: 'membresia',
      comparar: 'reservar',
    },
    crew: {
      calendario: 'asignaciones',
      incidencias: 'asignaciones',
      historial: 'perfil',
      configuracion: 'perfil',
      checklist: 'asignaciones',
      agenda: 'asignaciones',
      pagos: 'perfil',
    },
    operator: {
      aeronave: 'aeronaves',
    },
  }
  const sections = roleSections[role] || []
  const fallback = role === 'client' ? 'reservar' : sections[0]?.id || 'dashboard'
  const normalizedSection = legacyAliases[role]?.[section] || section
  return sections.some((item) => item.id === normalizedSection) ? normalizedSection : fallback
}

export function resolveRoleSectionPath(role, sectionOrItem) {
  const sectionItem =
    typeof sectionOrItem === 'object' && sectionOrItem !== null
      ? sectionOrItem
      : (roleSections[role] || []).find((item) => item.id === sectionOrItem)

  if (sectionItem?.path) {
    return sectionItem.path
  }

  const basePath = roleBasePaths[role] || ''
  const sectionId = sectionItem?.id || sectionOrItem || ''
  return `${basePath}/${sectionId}`.replace(/\/+$/, '')
}

export function resolveRoleSectionRoute(role, sectionOrItem) {
  const sectionItem =
    typeof sectionOrItem === 'object' && sectionOrItem !== null
      ? sectionOrItem
      : (roleSections[role] || []).find((item) => item.id === sectionOrItem)

  const sectionId = sectionItem?.id || sectionOrItem || ''

  if (role === 'operator' && sectionId === 'empty-legs') {
    return { name: 'operator-empty-legs' }
  }

  if (role === 'crew' && sectionItem?.path === '/sobrecargo/disponibilidad') {
    return { name: 'sobrecargo-disponibilidad' }
  }

  if (role === 'admin') {
    if (sectionId === 'empty-legs') return { name: 'admin-empty-legs', params: { id: '' } }
    if (sectionId === 'permisos-financieros') return { name: 'admin-financial-permissions' }
    return {
      name: 'admin',
      params: sectionId ? { section: sectionId } : {},
    }
  }

  const routeNameByRole = {
    client: 'cliente',
    operator: 'operador',
    crew: 'crew',
    admin: 'admin',
  }

  const routeName = routeNameByRole[role]

  if (!routeName) {
    return { path: resolveRoleSectionPath(role, sectionItem || sectionOrItem) }
  }

  return {
    name: routeName,
    params: sectionId ? { section: sectionId } : {},
  }
}
