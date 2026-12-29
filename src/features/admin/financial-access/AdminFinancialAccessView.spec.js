import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  route: { name: 'admin-financial-permissions', params: {} },
  auth: { user: { id: 1 } },
  api: {
    capabilities: vi.fn(), administrators: vi.fn(), financialEnvironment: vi.fn(), clients: vi.fn(), catalog: vi.fn(), forUser: vi.fn(), audit: vi.fn(),
    testAccounts: vi.fn(), testProviders: vi.fn(), testAudit: vi.fn(),
    assign: vi.fn(), revoke: vi.fn(), authorizeAccount: vi.fn(), revokeAccount: vi.fn(),
    authorizeProvider: vi.fn(), revokeProvider: vi.fn(),
  },
}))

vi.mock('vue-router', () => ({ useRoute: () => mocks.route }))
vi.mock('../../../stores/auth', () => ({ useAuthStore: () => mocks.auth }))
vi.mock('../../../stores', () => ({ pinia: {} }))
vi.mock('./financialAccessApi', () => ({
  financialAccessApi: mocks.api,
  financialAccessError: (error) => Number(error?.status) === 503
    ? 'El módulo de configuración financiera todavía no está disponible.'
    : Number(error?.status) === 403 ? 'Laravel rechazó esta operación por falta de permisos.' : error?.message || 'Error',
}))

import AdminFinancialAccessView from './AdminFinancialAccessView.vue'

const admin = { id: 2, name: 'Finanzas', email: 'finance@example.test', role: 'admin', status: 'active' }
const adminPage = { administrators: { data: [admin], current_page: 1, last_page: 1 } }
const baseCapabilities = {
  can_view_financial_permissions: true,
  can_assign_financial_permissions: true,
  can_revoke_financial_permissions: true,
  can_manage_financial_permissions: true,
  can_view_test_accounts: true,
  can_authorize_test_accounts: true,
  can_revoke_test_accounts: true,
  can_view_test_providers: true,
  can_authorize_test_providers: true,
  can_revoke_test_providers: true,
  can_view_test_access_audit: true,
}

function environmentContract({ test = true, live = false, testConnectivity = false, liveConnectivity = false } = {}) {
  const mode = (configured, connectivityVerified) => ({
    credentials_compatible: configured,
    webhook_configured: configured,
    connectivity_verified: connectivityVerified,
  })
  const availability = (configured) => ({ configured, empty_legs: configured, charter: configured })
  return { financial_environment: {
    environment: 'unknown', stripe_mode_allowed: 'per_booking',
    products: { charter: true, empty_legs: true },
    availability_by_mode: { stripe_test: availability(test), stripe_live: availability(live) },
    mode_configuration: {
      database_driver: 'pgsql', test_live_isolated_by_persisted_reservation_scope: true,
      operational: false,
      stripe_test: mode(test, testConnectivity), stripe_live: mode(live, liveConnectivity),
    },
    unavailable_reasons_by_mode: {
      test: test ? [] : ['stripe_test_credentials_incompatible'],
      live: live ? [] : ['stripe_live_credentials_incompatible'],
    },
  } }
}

function resolveDefaultApi() {
  mocks.api.capabilities.mockResolvedValue({ capabilities: baseCapabilities })
  mocks.api.administrators.mockResolvedValue(adminPage)
  mocks.api.financialEnvironment.mockResolvedValue(environmentContract())
  mocks.api.clients.mockResolvedValue({ clients: { data: [{ id: 3, name: 'Cliente TEST', email: 'client@example.test', role: 'client', status: 'active' }], current_page: 1, last_page: 1 } })
  mocks.api.catalog.mockResolvedValue({ permissions: [
    { code: 'empty_legs.payments.read', product: 'empty_legs', description: 'Consultar pagos' },
    { code: 'financial_permissions.assign', product: 'platform', description: 'Administrar permisos' },
    { code: 'charter.refunds.create', product: 'charter', description: 'Charter independiente' },
  ] })
  mocks.api.forUser.mockResolvedValue({ assignments: [] })
  mocks.api.audit.mockResolvedValue({ audit: [] })
  mocks.api.testAccounts.mockResolvedValue({ accounts: [] })
  mocks.api.testProviders.mockResolvedValue({ providers: { data: [{ id: 44, provider_id: 44, company_name: 'Proveedor comercial sin TEST', approval_status: 'approved', access_enabled: true, active: null, authorization_status: 'not_authorized', aircraft_metrics: { commercial: 2, synthetic_test: 0 }, commercial_publication_count: 3, test_publication_count: 0 }], current_page: 1, last_page: 1 } })
  mocks.api.testAudit.mockResolvedValue({ audit: [] })
  mocks.api.assign.mockResolvedValue({ success: true })
  mocks.api.revoke.mockResolvedValue({ success: true })
  mocks.api.authorizeAccount.mockResolvedValue({ success: true })
  mocks.api.revokeAccount.mockResolvedValue({ success: true })
  mocks.api.authorizeProvider.mockResolvedValue({ success: true })
  mocks.api.revokeProvider.mockResolvedValue({ success: true })
}

async function view() {
  const wrapper = mount(AdminFinancialAccessView)
  await flushPromises()
  return wrapper
}

describe('AdminFinancialAccessView permissions and TEST access', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.route.name = 'admin-financial-permissions'
    mocks.route.params = {}
    mocks.auth.user = { id: 1 }
    resolveDefaultApi()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('loads the real catalog and groups it by Laravel product', async () => {
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    await wrapper.get('button.user').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Empty Legs')
    expect(wrapper.text()).toContain('Administración financiera')
    expect(mocks.api.catalog).toHaveBeenCalledOnce()
  })

  it('exposes and assigns TEST contract permissions through the existing admin permission catalog', async () => {
    const permissions = [
      { code: 'empty_legs.test_contracts.read', product: 'empty_legs', description: 'Consultar autorizaciones contractuales TEST' },
      { code: 'empty_legs.test_contracts.authorize', product: 'empty_legs', description: 'Autorizar contratos TEST' },
      { code: 'empty_legs.test_contracts.revoke', product: 'empty_legs', description: 'Revocar contratos TEST' },
    ]
    mocks.api.catalog.mockResolvedValue({ permissions })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    await wrapper.get('button.user').trigger('click')
    await flushPromises()
    await wrapper.get('textarea').setValue('Permiso limitado para pruebas contractuales TEST')

    for (const permission of permissions) {
      const row = wrapper.findAll('.perm').find((candidate) => candidate.text().includes(permission.code))
      expect(row).toBeTruthy()
      expect(row.text()).toContain('No asignado')
      await row.get('button').trigger('click')
      await flushPromises()
      await wrapper.get('textarea').setValue('Permiso limitado para pruebas contractuales TEST')
    }

    expect(mocks.api.assign.mock.calls.map(([, code]) => code)).toEqual(permissions.map(({ code }) => code))
    expect(mocks.api.assign).toHaveBeenCalledTimes(permissions.length)
  })

  it('shows TEST and LIVE concurrently and explains per-booking mode selection', async () => {
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('Stripe')
    expect(wrapper.text()).toContain('Alcance TEST')
    expect(wrapper.text()).toContain('Alcance LIVE')
    expect(wrapper.text()).toContain('Laravel determina el modo Stripe según la clasificación de cada reservación.')
    expect(wrapper.text()).toContain('Alcance TEST · Disponible')
    expect(wrapper.findAll('button').some((button) => /Cambiar|Usar DEMO|Usar LIVE/.test(button.text()))).toBe(false)
  })

  it('reports TEST available and LIVE unavailable from the independent availability objects', async () => {
    mocks.api.financialEnvironment.mockResolvedValue(environmentContract({ test: true, live: false }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    const text = wrapper.text()
    expect(text).toContain('Stripe')
    expect(text).toContain('Alcance TEST')
    expect(text).toContain('Alcance LIVE')
    expect(text).toContain('stripe_live_credentials_incompatible')
    expect(text).toContain('Conectividad verificadaNo verificada')
  })

  it('reports LIVE available and TEST unavailable', async () => {
    mocks.api.financialEnvironment.mockResolvedValue(environmentContract({ test: false, live: true }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('Alcance TEST · No disponible')
    expect(wrapper.text()).toContain('Alcance LIVE · Disponible')
  })

  it('shows both modes as unavailable when Laravel reports both configured values false', async () => {
    mocks.api.financialEnvironment.mockResolvedValue(environmentContract({ test: false, live: false }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('Alcance TEST · No disponible')
    expect(wrapper.text()).toContain('Alcance LIVE · No disponible')
  })

  it('shows connectivity as not verified when connectivity_verified is false', async () => {
    mocks.api.financialEnvironment.mockResolvedValue(environmentContract({ testConnectivity: false, liveConnectivity: false }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.findAll('.stripe-mode-card').every((card) => card.text().includes('Conectividad verificadaNo verificada'))).toBe(true)
  })

  it('rejects the previous or incompatible single-mode contract without inventing parallel state', async () => {
    mocks.api.financialEnvironment.mockResolvedValue({ financial_environment: {
      environment: 'demo', stripe_mode_allowed: 'test', products: { charter: true, empty_legs: true },
      availability: { charter_payments: true, empty_legs_payments: true }, configuration: { operational: true }, unavailable_reasons: [],
    } })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('contrato de entorno financiero compatible')
    expect(wrapper.text()).not.toContain('STRIPE LIVE')
  })

  it('allows consultation while a read capability alone cannot authorize or revoke TEST access', async () => {
    mocks.api.capabilities.mockResolvedValue({ capabilities: {
      can_view_test_accounts: true, can_view_test_providers: true,
    } })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(4)').trigger('click')
    expect(mocks.api.testAccounts).toHaveBeenCalledOnce()
    expect(wrapper.findAll('button').some((button) => /Autorizar TEST|Revocar TEST/.test(button.text()) && button.element.disabled)).toBe(true)
  })

  it('authorizes a TEST client only with its dedicated capability and an explicit reason', async () => {
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(4)').trigger('click')
    await wrapper.get('textarea').setValue('Validación de pago TEST')
    await wrapper.findAll('button').find((button) => button.text() === 'Autorizar TEST').trigger('click')
    await flushPromises()
    expect(mocks.api.authorizeAccount).toHaveBeenCalledWith(3, 'Validación de pago TEST')
    expect(wrapper.text()).toContain('Laravel confirmó la operación.')
  })

  it('keeps provider authorization separate from account authorization', async () => {
    mocks.api.capabilities.mockResolvedValue({ capabilities: {
      can_view_test_accounts: true,
      can_authorize_test_accounts: true,
      can_view_test_providers: true,
    } })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(5)').trigger('click')
    await wrapper.get('textarea').setValue('Validación de proveedor TEST')
    const action = wrapper.findAll('button').find((button) => button.text() === 'Autorizar TEST')
    expect(action.element.disabled).toBe(true)
    await action.trigger('click')
    expect(mocks.api.authorizeProvider).not.toHaveBeenCalled()
    expect(mocks.api.authorizeAccount).not.toHaveBeenCalled()
  })

  it('shows commercial providers without existing TEST access from the TEST directory endpoint', async () => {
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(5)').trigger('click')
    expect(wrapper.text()).toContain('Directorio disponible: 1 proveedores.')
    expect(wrapper.text()).toContain('Proveedor comercial sin TEST')
    expect(wrapper.text()).toContain('Sin autorización')
    expect(wrapper.text()).toContain('2')
    expect(wrapper.findAll('button').some((button) => button.text() === 'Autorizar TEST' && !button.element.disabled)).toBe(true)
    expect(mocks.api.testProviders).toHaveBeenCalledWith({ page: 1 })
  })

  it('distinguishes missing, active, and revoked TEST authorizations', async () => {
    mocks.api.testProviders.mockResolvedValueOnce({ providers: { data: [
      { id: 44, provider_id: 44, company_name: 'Sin TEST', active: null, authorization_status: 'not_authorized' },
      { id: 45, provider_id: 45, company_name: 'TEST activa', active: true, authorization_status: 'active' },
      { id: 46, provider_id: 46, company_name: 'TEST revocada', active: false, authorization_status: 'revoked', authorization_id: 946 },
    ], current_page: 1, last_page: 1 } })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(5)').trigger('click')
    const statuses = wrapper.findAll('tbody tr').slice(0, 3).map((row) => row.element.children[3].textContent)
    expect(statuses).toEqual(['Sin autorización', 'Activa', 'Revocada'])
  })

  it('revokes TEST provider access using the authorization record ID from the directory row', async () => {
    mocks.api.testProviders.mockResolvedValueOnce({ providers: { data: [{
      id: 44, provider_id: 44, company_name: 'Proveedor con TEST', active: true,
      authorization_id: 908, reason: 'Autorizado',
    }], current_page: 1, last_page: 1 } })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(5)').trigger('click')
    await wrapper.get('textarea').setValue('Se cierra la prueba TEST')
    await wrapper.findAll('button').find((button) => button.text() === 'Revocar TEST').trigger('click')
    await flushPromises()
    expect(mocks.api.revokeProvider).toHaveBeenCalledWith(908, 'Se cierra la prueba TEST')
  })

  it('loads provider candidate pages returned by the authorized TEST directory', async () => {
    mocks.api.testProviders
      .mockResolvedValueOnce({ providers: { data: [{ id: 44, provider_id: 44, company_name: 'Proveedor página uno' }], current_page: 1, last_page: 2 } })
      .mockResolvedValueOnce({ providers: { data: [{ id: 45, provider_id: 45, company_name: 'Proveedor página dos' }], current_page: 2, last_page: 2 } })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(5)').trigger('click')
    expect(wrapper.text()).toContain('Proveedor página uno')
    expect(wrapper.text()).toContain('Proveedor página dos')
    expect(mocks.api.testProviders).toHaveBeenCalledWith({ page: 2 })
  })

  it('distinguishes a confirmed empty provider directory from a read error and missing permission', async () => {
    mocks.api.testProviders.mockResolvedValueOnce({ providers: { data: [], current_page: 1, last_page: 1 } })
    const empty = await view()
    await empty.get('nav button:nth-child(5)').trigger('click')
    expect(empty.text()).toContain('no hay proveedores elegibles')

    mocks.api.testProviders.mockRejectedValueOnce(Object.assign(new Error('backend unavailable'), { status: 503 }))
    const failed = await view()
    await failed.get('nav button:nth-child(5)').trigger('click')
    expect(failed.get('[role=alert]').text()).toContain('Error al consultar el directorio TEST')

    mocks.api.capabilities.mockResolvedValue({ capabilities: { can_view_test_providers: false } })
    const denied = await view()
    await denied.get('nav button:nth-child(5)').trigger('click')
    expect(denied.text()).toContain('Sin permiso')
    expect(mocks.api.testProviders).toHaveBeenCalledTimes(2)
  })

  it('revokes an active TEST client authorization using its persisted authorization ID', async () => {
    mocks.api.testAccounts.mockResolvedValue({ accounts: [{ id: 91, user_id: 3, active: true, reason: 'Razón previa' }] })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(4)').trigger('click')
    await wrapper.get('textarea').setValue('La prueba ya terminó')
    await wrapper.findAll('button').find((button) => button.text() === 'Revocar TEST').trigger('click')
    await flushPromises()
    expect(mocks.api.revokeAccount).toHaveBeenCalledWith(91, 'La prueba ya terminó')
  })

  it('does not repeat a TEST write while it is in flight', async () => {
    let finish
    mocks.api.authorizeAccount.mockReturnValue(new Promise((resolve) => { finish = resolve }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(4)').trigger('click')
    await wrapper.get('textarea').setValue('Prueba de pago autorizada')
    const button = wrapper.findAll('button').find((item) => item.text() === 'Autorizar TEST')
    await button.trigger('click')
    await flushPromises()
    await button.trigger('click')
    expect(mocks.api.authorizeAccount).toHaveBeenCalledTimes(1)
    finish({ success: true })
    await flushPromises()
  })

  it('assigns an individual permission only after a confirmed server request with a reason', async () => {
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    await wrapper.get('button.user').trigger('click')
    await wrapper.get('textarea').setValue('Necesario para conciliación diaria')
    const assignButton = wrapper.findAll('button').find((button) => button.text() === 'Asignar')
    await assignButton.trigger('click')
    await flushPromises()
    expect(mocks.api.assign).toHaveBeenCalledWith(2, 'empty_legs.payments.read', 'Necesario para conciliación diaria')
    expect(wrapper.text()).toContain('Laravel confirmó la operación.')
  })

  it('does not report success when Laravel rejects an assignment with 403', async () => {
    mocks.api.assign.mockRejectedValue(Object.assign(new Error('Forbidden'), { status: 403 }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    await wrapper.get('button.user').trigger('click')
    await wrapper.get('textarea').setValue('Motivo de permiso administrativo')
    await wrapper.findAll('button').find((button) => button.text() === 'Asignar').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Laravel rechazó esta operación')
    expect(wrapper.text()).not.toContain('Laravel confirmó la operación.')
  })

  it('allows revocation only when Laravel returns the exact revoke capability', async () => {
    mocks.api.forUser.mockResolvedValue({ assignments: [{ id: 10, is_active: true, permission: { code: 'empty_legs.payments.read' } }] })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    await wrapper.get('button.user').trigger('click')
    expect(wrapper.findAll('button').find((button) => button.text() === 'Revocar').element.disabled).toBe(false)
    await wrapper.get('textarea').setValue('Terminar acceso financiero temporal')
    await wrapper.findAll('button').find((button) => button.text() === 'Revocar').trigger('click')
    await flushPromises()
    expect(mocks.api.revoke).toHaveBeenCalledWith(2, 'empty_legs.payments.read', 'Terminar acceso financiero temporal')
  })

  it('blocks all actions when capabilities return HTTP 503', async () => {
    mocks.api.capabilities.mockRejectedValue(Object.assign(new Error('Unavailable'), { status: 503 }))
    const wrapper = await view()
    expect(wrapper.text()).toContain('El módulo de configuración financiera todavía no está disponible.')
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    expect(wrapper.findAll('button').some((button) => button.text() === 'Asignar' && !button.element.disabled)).toBe(false)
    expect(mocks.api.assign).not.toHaveBeenCalled()
    expect(mocks.api.authorizeAccount).not.toHaveBeenCalled()
  })

  it('identifies an undeployed financial environment endpoint and keeps the view blocked', async () => {
    mocks.api.financialEnvironment.mockRejectedValue(Object.assign(new Error('Not found'), { status: 404 }))
    const wrapper = await view()
    expect(wrapper.text()).toContain('Laravel desplegado todavía no publica GET /api/v1/admin/financial-environment.')
    expect(wrapper.text()).toContain('El estado de pagos no se puede confirmar')
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('las operaciones financieras permanecen bloqueadas.')
  })

  it('keeps environment 403 independent and states the missing read authorization', async () => {
    mocks.api.financialEnvironment.mockRejectedValue(Object.assign(new Error('Forbidden'), { status: 403 }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('Se requiere la capacidad financial_permissions.read')
    expect(wrapper.text()).toContain('permanecen bloqueados')
  })

  it('reports an environment 503 without treating it as an empty financial response', async () => {
    mocks.api.financialEnvironment.mockRejectedValue(Object.assign(new Error('Unavailable'), { status: 503 }))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('temporalmente no disponible (HTTP 503)')
    expect(wrapper.text()).not.toContain('No es el entorno conectado.')
  })

  it('offers a retry after an environment connection error', async () => {
    mocks.api.financialEnvironment.mockRejectedValueOnce(new Error('Network error'))
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(2)').trigger('click')
    expect(wrapper.text()).toContain('Usa «Actualizar» para volver a intentar')
    mocks.api.financialEnvironment.mockResolvedValue(environmentContract({ test: false, live: true, liveConnectivity: true }))
    await wrapper.findAll('nav button').find((button) => button.text() === 'Actualizar').trigger('click')
    await flushPromises()
    expect(wrapper.text()).not.toContain('Usa «Actualizar» para volver a intentar')
    expect(wrapper.text()).toContain('Stripe')
  })

  it('prevents self escalation even when the actor has assignment capability', async () => {
    mocks.route.name = 'admin-user-financial-permissions'
    mocks.route.params = { id: '1' }
    mocks.api.administrators.mockResolvedValue({ administrators: { data: [{ ...admin, id: 1 }], current_page: 1, last_page: 1 } })
    mocks.api.forUser.mockResolvedValue({ assignments: [] })
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    expect(wrapper.findAll('button').some((button) => button.text() === 'Asignar' && !button.element.disabled)).toBe(false)
    expect(mocks.api.assign).not.toHaveBeenCalled()
  })

  it('does not expose Charter permission changes through the Empty Legs financial manager', async () => {
    const wrapper = await view()
    await wrapper.get('nav button:nth-child(3)').trigger('click')
    await wrapper.get('button.user').trigger('click')
    const charterButton = wrapper.findAll('button').find((button) => button.text() === 'Asignar' && button.element.parentElement?.textContent.includes('charter.refunds.create'))
    expect(charterButton.element.disabled).toBe(true)
    expect(mocks.api.assign).not.toHaveBeenCalledWith(2, 'charter.refunds.create', expect.any(String))
  })
})
