/* @vitest-environment jsdom */

import { afterEach, describe, expect, it, vi } from 'vitest'

async function loadRouterWithAuthStore(authStore) {
  vi.resetModules()

  vi.doMock('../stores', () => ({
    pinia: {},
  }))

  vi.doMock('../stores/auth', () => ({
    useAuthStore: () => authStore,
  }))

  const module = await import('../router/index.js')
  return module.default
}

describe('admin router policy', () => {
  afterEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
  })

  it('marks admin routes as explicit authenticated admin-only routes', async () => {
    const router = await loadRouterWithAuthStore({
      token: null,
      loaded: true,
      initialized: true,
      isAuthenticated: false,
      user: null,
      dashboardPath: '/cliente/reservar',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => false),
      hasRole: vi.fn(() => false),
    })

    const adminRoute = router.resolve('/admin/ejecutivo')
    const crewDirectoryRoute = router.resolve('/admin/sobrecargos')
    const crewAvailabilityRoute = router.resolve('/admin/sobrecargos/disponibilidad')
    const crewOperationsRoute = router.resolve('/admin/sobrecargos/operaciones')
    const crewInFlightRoute = router.resolve('/admin/sobrecargos/en-vuelo')
    const logbookRoute = router.resolve(
      '/admin/sobrecargos-bitacora/8/bitacora?operationId=46&tab=preflight',
    )
    expect(logbookRoute.name).toBe('admin-sobrecargo-bitacora')
    expect(logbookRoute.params).toMatchObject({ section: 'sobrecargos-bitacora', crewId: '8' })
    expect(logbookRoute.meta.requiresAdmin).toBe(true)
    const groupRoute = router.resolve('/admin/incidencias/operaciones/46/sobrecargos/8')
    expect(groupRoute.name).toBe('admin-incidencias-grupo')
    expect(groupRoute.params).toMatchObject({
      section: 'incidencias',
      operationId: '46',
      crewId: '8',
    })
    expect(groupRoute.meta.requiresAdmin).toBe(true)
    const crewIncidentsRoute = router.resolve('/admin/sobrecargos/incidencias')

    for (const id of [15, 16, 17]) {
      for (const suffix of ['', '/evidencias']) {
        const route = router.resolve(`/admin/incidencias/${id}${suffix}`)
        expect(route.params).toMatchObject({ section: 'incidencias', id: String(id) })
        expect(route.meta.requiresAdmin).toBe(true)
        expect(route.meta.requiresAuth).toBe(true)
        expect(route.meta.role).toBe('admin')
      }
    }
    expect(adminRoute.meta.requiresAuth).toBe(true)
    expect(adminRoute.meta.requiresAdmin).toBe(true)
    expect(adminRoute.meta.role).toBe('admin')
    expect(crewDirectoryRoute.meta.requiresAuth).toBe(true)
    expect(crewDirectoryRoute.meta.requiresAdmin).toBe(true)
    expect(crewAvailabilityRoute.meta.requiresAuth).toBe(true)
    expect(crewAvailabilityRoute.meta.requiresAdmin).toBe(true)
    expect(crewAvailabilityRoute.meta.role).toBe('admin')
    expect(crewOperationsRoute.meta.requiresAuth).toBe(true)
    expect(crewInFlightRoute.meta.requiresAuth).toBe(true)
    expect(crewIncidentsRoute.meta.requiresAuth).toBe(true)
  })

  it('resolves all financial URLs to the workspace route with admin-only guards, including direct reload URLs', async () => {
    const router = await loadRouterWithAuthStore({
      token: 'session-token',
      loaded: true,
      initialized: true,
      isAuthenticated: true,
      user: { id: 7, role: 'admin' },
      dashboardPath: '/admin/ejecutivo',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => true),
      hasRole: vi.fn(() => true),
    })
    const executiveWorkspaceComponent = router.resolve('/admin/ejecutivo').matched[0].components.default
    const urls = [
      ['/admin/permisos-financieros', 'admin-financial-permissions'],
      ['/admin/usuarios/42/permisos-financieros', 'admin-user-financial-permissions'],
      ['/admin/permisos-financieros/auditoria', 'admin-financial-permissions-audit'],
    ]

    for (const [url, name] of urls) {
      const resolved = router.resolve(url)
      expect(resolved.name).toBe(name)
      expect(resolved.matched[0].components.default).toBe(executiveWorkspaceComponent)
      expect(resolved.meta).toMatchObject({ requiresAuth: true, requiresAdmin: true, exactRole: true })
      await router.push(url)
      expect(router.currentRoute.value.name).toBe(name)
    }
  })

  it('redirects non-admin users away from direct financial URLs', async () => {
    const router = await loadRouterWithAuthStore({
      token: 'session-token',
      loaded: true,
      initialized: true,
      isAuthenticated: true,
      user: { id: 12, role: 'client' },
      dashboardPath: '/cliente/reservar',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => false),
      hasRole: vi.fn((role) => role === 'client'),
    })

    await router.push('/admin/permisos-financieros')

    expect(router.currentRoute.value.name).toBe('cliente')
  })

  it.each(['client', 'operator', 'admin'])(
    'enforces the Empty Legs route for the %s role',
    async (role) => {
      const admin = role === 'admin'
      const router = await loadRouterWithAuthStore({
        token: 'session-token',
        initialized: true,
        isAuthenticated: true,
        user: { id: 7, role },
        dashboardPath: role === 'operator' ? '/operador/dashboard' : '/cliente/reservar',
        hasAdminAccess: () => admin,
        hasRole: (required) => required === role,
      })

      expect(router.resolve('/admin/empty-legs').name).toBe('admin-empty-legs')
      const detail = router.resolve('/admin/empty-legs/publicaciones/19?page=2')
      expect(detail.meta).toMatchObject({
        requiresAdmin: true,
        requiresAuth: true,
        exactRole: true,
      })
      await router.push(detail.fullPath)
      if (admin) {
        expect(router.currentRoute.value.name).toBe('admin-empty-legs')
        expect(router.currentRoute.value.params.id).toBe('19')
      } else {
        expect(router.currentRoute.value.name).toBe(role === 'operator' ? 'operador' : 'cliente')
      }
    },
  )

  it.each(['client', 'operator', 'admin'])('guards booking supervision for %s', async (role) => {
    const router = await loadRouterWithAuthStore({
      token: 'session-token',
      initialized: true,
      isAuthenticated: true,
      user: { id: 7, role },
      dashboardPath:
        role === 'operator'
          ? '/operador/dashboard'
          : role === 'admin'
            ? '/admin/ejecutivo'
            : '/cliente/reservar',
      hasAdminAccess: () => role === 'admin',
      hasRole: (required) => required === role,
    })
    const operator = '/operador/empty-legs/3/reservaciones/15?page=2'
    const admin = '/admin/empty-legs/reservaciones/15'
    expect(router.resolve(operator).params).toMatchObject({ id: '3', bookingId: '15' })
    expect(router.resolve(admin).params).toMatchObject({ bookingId: '15' })
    await router.push(operator)
    expect(router.currentRoute.value.name === 'operator-empty-leg-bookings').toBe(
      role === 'operator',
    )
    await router.push(admin)
    expect(router.currentRoute.value.name === 'admin-empty-leg-bookings').toBe(role === 'admin')
  })

  it.each(['client', 'operator', 'admin'])(
    'guards Empty Legs finance routes for %s',
    async (role) => {
      const router = await loadRouterWithAuthStore({
        token: 'session-token',
        initialized: true,
        isAuthenticated: true,
        user: { id: 7, role },
        dashboardPath:
          role === 'operator'
            ? '/operador/dashboard'
            : role === 'admin'
              ? '/admin/ejecutivo'
              : '/cliente/reservar',
        hasAdminAccess: () => role === 'admin',
        hasRole: (required) => required === role,
      })
      const providerFinance = '/renta/operador/empty-legs/13/finanzas'
      const providerOverview = '/renta/operador/empty-legs/finanzas'
      const adminFinance = '/admin/empty-legs/finanzas'
      const adminPayments = '/admin/empty-legs/finanzas/pagos'
      const adminCharter = '/admin/empty-legs/finanzas/charter'
      expect(router.resolve(providerFinance).name).toBe('operator-empty-leg-finances')
      expect(router.resolve(providerOverview).name).toBe('operator-empty-leg-finances-overview')
      expect(router.resolve(providerOverview).params.id).toBeUndefined()
      expect(router.resolve(providerFinance).meta).toMatchObject({
        requiresAuth: true,
        exactRole: true,
      })
      expect(router.resolve(adminFinance).name).toBe('admin-empty-leg-finances')
      expect(router.resolve(adminPayments).name).toBe('admin-empty-leg-finance-resource')
      expect(router.resolve(adminPayments).params.kind).toBe('pagos')
      expect(router.resolve(adminCharter).name).toBe('admin-empty-leg-charter-exceptions')
      expect(router.resolve(adminFinance).meta).toMatchObject({
        requiresAdmin: true,
        requiresAuth: true,
        exactRole: true,
      })
      await router.push(providerFinance)
      expect(router.currentRoute.value.name === 'operator-empty-leg-finances').toBe(
        role === 'operator',
      )
      await router.push(adminFinance)
      expect(router.currentRoute.value.name === 'admin-empty-leg-finances').toBe(role === 'admin')
    },
  )

  it('redirects unauthenticated admin access to the operational login with the admin role preserved', async () => {
    const router = await loadRouterWithAuthStore({
      token: null,
      loaded: true,
      initialized: true,
      isAuthenticated: false,
      user: null,
      dashboardPath: '/cliente/reservar',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => false),
      hasRole: vi.fn(() => false),
    })

    await router.push('/admin/ejecutivo')

    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.role).toBe('admin')
    expect(router.currentRoute.value.query.redirect).toBe('/admin/ejecutivo')
    expect(router.currentRoute.value.query.session).toBe('expired')
  })

  it('supports direct admin crew URLs through redirects to the canonical admin section route', async () => {
    const authStore = {
      token: 'session-token',
      loaded: true,
      initialized: true,
      isAuthenticated: true,
      user: { id: 7, role: 'admin' },
      dashboardPath: '/admin/ejecutivo',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => true),
      hasRole: vi.fn(() => true),
    }

    const router = await loadRouterWithAuthStore(authStore)

    await router.push('/admin/sobrecargos')
    expect(router.currentRoute.value.name).toBe('admin')
    expect(router.currentRoute.value.params.section).toBe('sobrecargos')

    await router.push('/admin/sobrecargos/operaciones')
    expect(router.currentRoute.value.name).toBe('admin')
    expect(router.currentRoute.value.params.section).toBe('sobrecargo-operaciones')

    await router.push('/admin/sobrecargos/en-vuelo')
    expect(router.currentRoute.value.name).toBe('admin')
    expect(router.currentRoute.value.params.section).toBe('sobrecargos-en-vuelo')

    await router.push('/admin/sobrecargos/incidencias')
    expect(router.currentRoute.value.name).toBe('admin')
    expect(router.currentRoute.value.params.section).toBe('incidencias')
  })

  it('reuses the initialized admin session on section changes without refetching auth', async () => {
    const authStore = {
      token: 'session-token',
      loaded: false,
      initialized: true,
      isAuthenticated: true,
      user: { id: 7, role: 'admin' },
      dashboardPath: '/admin/ejecutivo',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(async () => {
        authStore.loaded = true
        return authStore.user
      }),
      hasAdminAccess: vi.fn(() => true),
      hasRole: vi.fn(() => true),
    }

    const router = await loadRouterWithAuthStore(authStore)

    await router.push('/admin/ejecutivo')
    await router.push('/admin/proveedores')

    expect(authStore.initialize).not.toHaveBeenCalled()
    expect(authStore.loadCurrentUser).not.toHaveBeenCalled()
    expect(router.currentRoute.value.name).toBe('admin')
    expect(router.currentRoute.value.params.section).toBe('proveedores')
  })

  it('waits for a single bootstrap on protected admin routes before resolving access', async () => {
    const authStore = {
      token: 'session-token',
      loaded: true,
      initialized: false,
      isAuthenticated: true,
      user: { id: 7, role: 'admin' },
      dashboardPath: '/admin/ejecutivo',
      initialize: vi.fn(async () => {
        authStore.initialized = true
        return authStore.user
      }),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => true),
      hasRole: vi.fn(() => true),
    }

    const router = await loadRouterWithAuthStore(authStore)

    await router.push('/admin/ejecutivo')

    expect(authStore.initialize).toHaveBeenCalledTimes(1)
    expect(authStore.loadCurrentUser).not.toHaveBeenCalled()
    expect(router.currentRoute.value.name).toBe('admin')
  })

  it('uses the explicit admin check as the authority for admin routes', async () => {
    const authStore = {
      token: 'session-token',
      loaded: true,
      initialized: true,
      isAuthenticated: true,
      user: { id: 7 },
      dashboardPath: '/admin/ejecutivo',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => true),
      hasRole: vi.fn(() => false),
    }

    const router = await loadRouterWithAuthStore(authStore)

    await router.push('/admin/ejecutivo')

    expect(router.currentRoute.value.name).toBe('admin')
    expect(authStore.hasAdminAccess).toHaveBeenCalledTimes(1)
    expect(authStore.hasRole).not.toHaveBeenCalled()
  })

  it('lets admin sessions enter authenticated client rental routes without client role checks', async () => {
    const authStore = {
      token: 'session-token',
      loaded: true,
      initialized: true,
      isAuthenticated: true,
      user: { id: 7, role: 'admin' },
      dashboardPath: '/admin/ejecutivo',
      initialize: vi.fn(),
      loadCurrentUser: vi.fn(),
      hasAdminAccess: vi.fn(() => true),
      hasRole: vi.fn(() => false),
    }

    const router = await loadRouterWithAuthStore(authStore)

    await router.push('/cliente/resultados/123')

    expect(router.currentRoute.value.name).toBe('cliente-detalle')
    expect(router.currentRoute.value.params.section).toBe('resultados')
    expect(authStore.hasAdminAccess).toHaveBeenCalledTimes(1)
    expect(authStore.hasRole).not.toHaveBeenCalled()
  })
})
