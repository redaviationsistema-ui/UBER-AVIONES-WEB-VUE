<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '../../../stores/auth'
import { pinia } from '../../../stores'
import { financialAccessApi as api, financialAccessError } from './financialAccessApi'
import { capabilityEnabled, isSelfTarget, permissionCapability, testAccessCapability, validReason } from './financialAccessPolicy'

const route = useRoute()
const auth = useAuthStore(pinia)
const tabs = [
  ['summary', 'Resumen'], ['environment', 'Entorno de pagos'],
  ['permissions', 'Administradores y permisos'], ['accounts', 'Clientes TEST'],
  ['providers', 'Proveedores TEST'], ['audit', 'Auditoría'],
]
const tab = ref('summary')
const capabilities = ref(null)
const capabilityReady = ref(false)
const catalog = ref([])
const financialEnvironment = ref(null)
const environmentLoaded = ref(false)
const environmentIssue = ref('')
const users = ref([])
const directoryClients = ref([])
const directoryProviders = ref([])
const selected = ref(null)
const assignments = ref([])
const permissionAudit = ref([])
const accessAudit = ref([])
const catalogLoaded = ref(false)
const accountsLoaded = ref(false)
const providersLoaded = ref(false)
const auditLoaded = ref(false)
const accounts = ref([])
const providers = ref([])
const query = ref('')
const reason = ref('')
const loading = ref(false)
const busy = ref(false)
const error = ref('')
const notice = ref('')

const cap = (key) => capabilityEnabled(capabilityReady.value, capabilities.value, key)
const canViewPermissions = computed(() => capabilityReady.value && permissionCapability(capabilities.value, 'read'))
const canReadPermissions = computed(() => canViewPermissions.value && catalogLoaded.value)
const canAssignPermissions = computed(() => permissionCapability(capabilities.value, 'assign'))
const canRevokePermissions = computed(() => permissionCapability(capabilities.value, 'revoke'))
const canReadAccounts = computed(() => accountsLoaded.value && testAccessCapability(capabilities.value, 'account', 'read'))
const canAuthorizeAccounts = computed(() => accountsLoaded.value && testAccessCapability(capabilities.value, 'account', 'authorize'))
const canRevokeAccounts = computed(() => accountsLoaded.value && testAccessCapability(capabilities.value, 'account', 'revoke'))
const canReadProviders = computed(() => providersLoaded.value && testAccessCapability(capabilities.value, 'provider', 'read'))
const canAuthorizeProviders = computed(() => providersLoaded.value && testAccessCapability(capabilities.value, 'provider', 'authorize'))
const canRevokeProviders = computed(() => providersLoaded.value && testAccessCapability(capabilities.value, 'provider', 'revoke'))
const canReadAccessAudit = computed(() => auditLoaded.value && cap('can_view_test_access_audit'))
const ownId = computed(() => Number(auth.user?.id || auth.user?.user?.id || 0))

function rows(value, key) {
  const container = value?.[key] ?? value
  if (Array.isArray(container)) return container
  if (Array.isArray(container?.data)) return container.data
  return []
}

function matchesQuery(record) {
  return `${record.id || ''} ${record.provider_id || ''} ${record.name || ''} ${record.company_name || ''} ${record.business_name || ''} ${record.email || ''}`
    .toLowerCase().includes(query.value.toLowerCase())
}

function isActive(user) {
  return String(user?.status || user?.estado || '').toLowerCase() === 'active'
}

function productName(product) {
  return ({ empty_legs: 'Empty Legs', platform: 'Administración financiera', charter: 'Charter' })[product] || product || 'Otros'
}

const groupedPermissions = computed(() => catalog.value.reduce((result, permission) => {
  const product = permission.product || 'other'
  ;(result[product] ||= []).push(permission)
  return result
}, {}))
const visibleUsers = computed(() => users.value.filter((user) =>
  `${user.id} ${user.name || ''} ${user.email || ''}`.toLowerCase().includes(query.value.toLowerCase()),
))
const activeAssignments = computed(() => assignments.value.filter((assignment) => assignment.is_active === true && !assignment.revoked_at))
const revokedAssignments = computed(() => assignments.value.filter((assignment) => assignment.is_active === false || assignment.revoked_at))
const environment = computed(() => financialEnvironment.value || {})
const environmentMode = computed(() => environment.value.environment || 'unknown')
const connectedProductAvailability = computed(() => environment.value.availability || {})
const accountCandidates = computed(() => directoryClients.value.filter(matchesQuery))
const providerCandidates = computed(() => directoryProviders.value.filter(matchesQuery))
const unavailable = computed(() => error.value.includes('no está disponible'))

function financialEnvironmentError(error) {
  const status = Number(error?.status) || 0
  if (status === 404) return 'Laravel desplegado todavía no publica GET /api/v1/admin/financial-environment. El estado de pagos no se puede confirmar; las operaciones financieras permanecen bloqueadas.'
  if (status === 403) return 'Laravel negó la lectura del entorno financiero. Se requiere la capacidad financial_permissions.read; el estado y las operaciones permanecen bloqueados.'
  if (status === 503) return 'Laravel reporta el entorno financiero temporalmente no disponible (HTTP 503). El estado y las operaciones permanecen bloqueados.'
  if (error) return 'No fue posible conectar con Laravel para consultar el entorno financiero. Usa «Actualizar» para volver a intentar; el estado y las operaciones permanecen bloqueados.'
  return status
    ? `Laravel devolvió HTTP ${status} al consultar el entorno financiero. El estado y las operaciones permanecen bloqueados.`
    : 'Laravel no devolvió un contrato de entorno financiero compatible. El estado y las operaciones permanecen bloqueados.'
}

function isFinancialEnvironmentContract(value) {
  const status = value?.financial_environment
  return Boolean(status && typeof status === 'object'
    && ['live', 'demo', 'unknown'].includes(status.environment)
    && status.products && typeof status.products === 'object'
    && status.availability && typeof status.availability === 'object'
    && status.configuration && typeof status.configuration === 'object'
    && Array.isArray(status.unavailable_reasons))
}

function permissionCode(permission) { return permission?.code || permission?.permission_code || '' }
function hasPermission(code) {
  return activeAssignments.value.some((assignment) =>
    (assignment.permission?.code || assignment.permission_code) === code,
  )
}
function testAccountForUser(userId) { return accounts.value.find((row) => Number(row.user_id || row.user?.id) === Number(userId)) }
function testProviderForId(providerId) { return providers.value.find((row) => Number(row.provider_id || row.provider?.id) === Number(providerId)) }

async function paginatedUsers() {
  const all = []
  let page = 1
  while (page <= 100) {
    const response = await api.administrators(page)
    const pageValue = response.administrators
    all.push(...rows(response, 'administrators'))
    const lastPage = Number(pageValue?.last_page || pageValue?.meta?.last_page || response.meta?.last_page || page)
    if (page >= lastPage) break
    page += 1
  }
  return all
}

async function paginatedProviders() {
  const all = []
  let page = 1
  while (page <= 100) {
    const response = await api.providersDirectory(page)
    const pageValue = response.providers
    all.push(...rows(response, 'providers'))
    const lastPage = Number(pageValue?.last_page || pageValue?.meta?.last_page || response.meta?.last_page || page)
    if (page >= lastPage) break
    page += 1
  }
  return all
}

async function paginatedClients() {
  const all = []
  let page = 1
  while (page <= 100) {
    const response = await api.clients(page)
    const pageValue = response.clients
    all.push(...rows(response, 'clients'))
    const lastPage = Number(pageValue?.last_page || pageValue?.meta?.last_page || response.meta?.last_page || page)
    if (page >= lastPage) break
    page += 1
  }
  return all
}

async function loadCapabilities() {
  capabilityReady.value = false
  capabilities.value = null
  const response = await api.capabilities()
  capabilities.value = response.capabilities || null
  capabilityReady.value = Boolean(capabilities.value && typeof capabilities.value === 'object')
  if (!capabilityReady.value) throw new Error('Laravel no devolvió capacidades financieras válidas.')
}

async function load() {
  if (loading.value || busy.value) return
  loading.value = true
  error.value = ''
  notice.value = ''
  try {
    await loadCapabilities()
    const [usersResult, catalogResult, environmentResult, accountsResult, providersResult, auditResult] = await Promise.allSettled([
      canViewPermissions.value ? paginatedUsers() : Promise.resolve(null),
      canViewPermissions.value ? api.catalog() : Promise.resolve(null),
      canViewPermissions.value ? api.financialEnvironment() : Promise.resolve(null),
      testAccessCapability(capabilities.value, 'account', 'read') ? api.testAccounts() : Promise.resolve(null),
      testAccessCapability(capabilities.value, 'provider', 'read') ? api.testProviders() : Promise.resolve(null),
      cap('can_view_test_access_audit') ? api.testAudit() : Promise.resolve(null),
    ])
    catalogLoaded.value = catalogResult.status === 'fulfilled' && Boolean(catalogResult.value)
    environmentLoaded.value = environmentResult.status === 'fulfilled' && isFinancialEnvironmentContract(environmentResult.value)
    environmentIssue.value = environmentResult.status === 'rejected'
      ? financialEnvironmentError(environmentResult.reason)
      : canViewPermissions.value && !environmentLoaded.value
        ? financialEnvironmentError(null)
        : ''
    accountsLoaded.value = accountsResult.status === 'fulfilled' && Boolean(accountsResult.value)
    providersLoaded.value = providersResult.status === 'fulfilled' && Boolean(providersResult.value)
    auditLoaded.value = auditResult.status === 'fulfilled' && Boolean(auditResult.value)
    users.value = usersResult.status === 'fulfilled' && usersResult.value ? usersResult.value : []
    catalog.value = catalogLoaded.value ? rows(catalogResult.value, 'permissions') : []
    financialEnvironment.value = environmentLoaded.value ? environmentResult.value.financial_environment : null
    accounts.value = accountsLoaded.value ? rows(accountsResult.value, 'accounts') : []
    providers.value = providersLoaded.value ? rows(providersResult.value, 'providers') : []
    directoryClients.value = []
    directoryProviders.value = []
    accessAudit.value = auditLoaded.value ? rows(auditResult.value, 'audit') : []
    if (environmentResult.status === 'rejected') {
      error.value = financialEnvironmentError(environmentResult.reason)
    } else if (canViewPermissions.value && !environmentLoaded.value) {
      error.value = financialEnvironmentError(null)
    }
    const rejected = [usersResult, catalogResult, accountsResult, providersResult, auditResult]
      .find((result) => result.status === 'rejected' && result.reason?.status !== 403)
    if (rejected && !error.value) error.value = financialAccessError(rejected.reason)
    if (route.params.id) {
      const target = users.value.find((user) => String(user.id) === String(route.params.id))
      if (target) await selectUser(target)
    }
  } catch (caught) {
    capabilityReady.value = false
    capabilities.value = null
    error.value = financialAccessError(caught)
  } finally {
    loading.value = false
  }
}

async function loadProviderDirectory() {
  if (!canReadProviders.value) return []
  try {
    return await paginatedProviders()
  } catch {
    return []
  }
}

async function loadEligibleClients() {
  if (!canReadAccounts.value || directoryClients.value.length) return
  try {
    directoryClients.value = await paginatedClients()
  } catch (caught) {
    error.value = financialAccessError(caught)
  }
}

async function switchTab(nextTab) {
  tab.value = nextTab
  error.value = ''
  if (nextTab === 'accounts') await loadEligibleClients()
  if (nextTab === 'providers' && canReadProviders.value && !directoryProviders.value.length) {
    directoryProviders.value = await loadProviderDirectory()
  }
}

async function selectUser(user) {
  if (!user) {
    selected.value = null
    assignments.value = []
    permissionAudit.value = []
    return
  }
  if (!canReadPermissions.value) return
  selected.value = user
  error.value = ''
  assignments.value = []
  permissionAudit.value = []
  try {
    const [response, auditResponse] = await Promise.all([
      api.forUser(user.id), api.audit(user.id),
    ])
    assignments.value = rows(response, 'assignments')
    permissionAudit.value = rows(auditResponse, 'audit')
  } catch (caught) {
    error.value = financialAccessError(caught)
  }
}

async function refreshAfterMutation() {
  await loadCapabilities()
  if (selected.value) await selectUser(selected.value)
  if (testAccessCapability(capabilities.value, 'account', 'read')) {
    accounts.value = rows(await api.testAccounts(), 'accounts')
    accountsLoaded.value = true
  }
  if (testAccessCapability(capabilities.value, 'provider', 'read')) {
    providers.value = rows(await api.testProviders(), 'providers')
    providersLoaded.value = true
  }
  if (cap('can_view_test_access_audit')) {
    accessAudit.value = rows(await api.testAudit(), 'audit')
    auditLoaded.value = true
  }
  window.dispatchEvent(new CustomEvent('skygroup:financial-capabilities-updated'))
}

async function confirmedAction({ title, target, capability, mutation, refresh = true }) {
  const reasonMinimum = 8
  if (busy.value || !capability || !validReason(reason.value, reasonMinimum)) {
    error.value = 'La capacidad debe estar confirmada y el motivo debe contener entre 8 y 500 caracteres.'
    return
  }
  if (!window.confirm(`${title}: ${target}?`)) return
  busy.value = true
  error.value = ''
  notice.value = ''
  try {
    await mutation()
    if (refresh) await refreshAfterMutation()
    notice.value = 'Laravel confirmó la operación.'
    reason.value = ''
    window.dispatchEvent(new CustomEvent('skygroup:financial-capabilities-updated'))
  } catch (caught) {
    error.value = financialAccessError(caught)
  } finally {
    busy.value = false
  }
}

async function changePermission(permission) {
  const code = permissionCode(permission)
  const revoke = hasPermission(code)
  if (permission.product === 'charter') {
    error.value = 'Los permisos Charter se gestionan mediante su autorización independiente.'
    return
  }
  if (isSelfTarget(selected.value?.id, ownId.value)) {
    error.value = 'No se permite modificar tus propios permisos financieros.'
    return
  }
  const allowed = revoke ? canRevokePermissions.value : canAssignPermissions.value
  await confirmedAction({
    title: revoke ? 'Revocar permiso' : 'Asignar permiso',
    target: `${code} a ${selected.value?.name || selected.value?.id}`,
    capability: allowed,
    mutation: () => revoke
      ? api.revoke(selected.value.id, code, reason.value.trim())
      : api.assign(selected.value.id, code, reason.value.trim()),
  })
}

async function changeTestAccess(kind, candidate, existing) {
  const revoke = existing?.active === true
  const allowed = kind === 'account'
    ? revoke ? canRevokeAccounts.value : canAuthorizeAccounts.value
    : revoke ? canRevokeProviders.value : canAuthorizeProviders.value
  const label = candidate.name || candidate.company_name || candidate.email || candidate.id
  await confirmedAction({
    title: `${revoke ? 'Revocar' : 'Autorizar'} acceso TEST`,
    target: label,
    capability: allowed,
    mutation: () => {
      if (kind === 'account') return revoke
        ? api.revokeAccount(existing.id, reason.value.trim())
        : api.authorizeAccount(candidate.id, reason.value.trim())
      return revoke
        ? api.revokeProvider(existing.id, reason.value.trim())
        : api.authorizeProvider(candidate.provider_id || candidate.id, reason.value.trim())
    },
  })
}

function date(value) { return value ? new Date(value).toLocaleString() : '—' }
function actorName(row) { return row.revoked_by?.name || row.granted_by?.name || row.authorizer?.name || row.actor?.name || row.admin?.name || '—' }
function boolStatus(value) { return value === true ? 'Disponible' : value === false ? 'No disponible' : 'No reportado por Laravel' }

onMounted(() => {
  if (route.name === 'admin-financial-permissions-audit') tab.value = 'audit'
  else if (route.name === 'admin-user-financial-permissions') tab.value = 'permissions'
  else tab.value = 'summary'
  void load()
})
</script>

<template>
  <main class="finance-access">
    <header class="hero">
      <div><p class="eyebrow">PANEL ADMINISTRATIVO · CONTROL INTERNO</p><h1>Configuración financiera</h1><p>Entorno, operación, permisos y accesos TEST informados por Laravel.</p></div>
      <div class="hero-links"><RouterLink to="/admin/dashboard">Volver al panel ejecutivo</RouterLink><RouterLink to="/admin/configuracion">Configuración general</RouterLink></div>
    </header>
    <nav aria-label="Secciones de configuración financiera">
      <button v-for="item in tabs" :key="item[0]" type="button" :class="{ active: tab === item[0] }" @click="switchTab(item[0])">{{ item[1] }}</button>
      <button type="button" :disabled="loading || busy" @click="load">{{ loading ? 'Consultando…' : 'Actualizar' }}</button>
    </nav>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <p v-if="unavailable" class="status-banner">El módulo de configuración financiera todavía no está disponible. Laravel no confirmó capacidades; las operaciones permanecen bloqueadas.</p>
    <p v-if="notice" class="notice" role="status">{{ notice }}</p>
    <p v-if="loading" role="status">Consultando capacidades y registros autorizados…</p>

    <template v-if="tab === 'summary'">
      <section class="cards">
        <article><span>Permisos del catálogo</span><strong>{{ canReadPermissions ? catalog.length : 'Sin acceso' }}</strong></article>
        <article><span>Administradores elegibles</span><strong>{{ canReadPermissions ? users.length : 'Sin acceso' }}</strong></article>
        <article><span>Autorizaciones de clientes TEST</span><strong>{{ canReadAccounts ? accounts.filter((row) => row.active === true).length : 'Sin acceso' }}</strong></article>
        <article><span>Autorizaciones de proveedores TEST</span><strong>{{ canReadProviders ? providers.filter((row) => row.active === true).length : 'Sin acceso' }}</strong></article>
        <article><span>Revocaciones de clientes TEST</span><strong>{{ canReadAccounts ? accounts.filter((row) => row.active === false).length : 'Sin acceso' }}</strong></article>
        <article><span>Revocaciones de proveedores TEST</span><strong>{{ canReadProviders ? providers.filter((row) => row.active === false).length : 'Sin acceso' }}</strong></article>
      </section>
      <section class="surface summary-environment"><div><span>Entorno informado</span><strong>{{ environmentLoaded ? environmentMode.toUpperCase() : 'No disponible' }}</strong></div><div><span>Stripe</span><strong>{{ environmentLoaded ? (environment.stripe_mode_allowed || 'No configurado').toUpperCase() : 'No disponible' }}</strong></div><div><span>Pagos Charter</span><strong>{{ environmentLoaded ? boolStatus(connectedProductAvailability.charter_payments) : 'No disponible' }}</strong></div><div><span>Pagos Empty Legs</span><strong>{{ environmentLoaded ? boolStatus(connectedProductAvailability.empty_legs_payments) : 'No disponible' }}</strong></div></section>
      <nav v-if="cap('can_view_payments') || cap('can_view_refunds') || cap('can_reconcile_payments') || cap('can_reconcile_refunds')" class="related-links" aria-label="Módulos financieros autorizados"><span>Módulos Empty Legs autorizados:</span><RouterLink v-if="cap('can_view_payments') || cap('can_reconcile_payments')" to="/admin/empty-legs/finanzas/pagos">Pagos y conciliación</RouterLink><RouterLink v-if="cap('can_view_refunds') || cap('can_reconcile_refunds')" to="/admin/empty-legs/finanzas/reembolsos">Devoluciones y conciliación</RouterLink></nav>
      <p class="muted">Las métricas administrativas y la disponibilidad financiera se muestran por separado y solo con respuestas de Laravel.</p>
    </template>

    <section v-else-if="tab === 'environment'" class="environment-workspace">
      <p v-if="!canViewPermissions" class="muted">Laravel no confirmó permiso de lectura del entorno financiero.</p>
      <p v-else-if="environmentIssue" class="error" role="alert">{{ environmentIssue }}</p>
      <template v-else-if="environmentLoaded">
        <div class="environment-grid">
          <article class="environment-card" :class="{ selected: environmentMode === 'demo' }"><p class="eyebrow">ENTORNO DE PRUEBAS</p><h2>DEMO</h2><span class="badge test-badge">Stripe TEST</span><p>{{ environmentMode === 'demo' ? 'Entorno conectado según Laravel.' : 'No es el entorno conectado.' }}</p><dl v-if="environmentMode === 'demo'"><dt>Base aislada</dt><dd>{{ boolStatus(environment.configuration?.database_isolated) }}</dd><dt>Credenciales Stripe</dt><dd>{{ boolStatus(environment.configuration?.credentials_compatible) }}</dd><dt>Webhook</dt><dd>{{ boolStatus(environment.configuration?.webhook_configured) }}</dd><dt>Estado operativo</dt><dd>{{ boolStatus(environment.configuration?.operational) }}</dd></dl><p v-else class="muted">El endpoint solo informa el entorno seleccionado por Laravel; no reporta estado paralelo de DEMO.</p></article>
          <article class="environment-card" :class="{ selected: environmentMode === 'live' }"><p class="eyebrow">ENTORNO COMERCIAL</p><h2>LIVE</h2><span class="badge live-badge">Stripe LIVE</span><p>{{ environmentMode === 'live' ? 'Entorno conectado según Laravel.' : 'No es el entorno conectado.' }}</p><dl v-if="environmentMode === 'live'"><dt>Credenciales Stripe</dt><dd>{{ boolStatus(environment.configuration?.credentials_compatible) }}</dd><dt>Webhook</dt><dd>{{ boolStatus(environment.configuration?.webhook_configured) }}</dd><dt>Estado operativo</dt><dd>{{ boolStatus(environment.configuration?.operational) }}</dd><dt>Estado de base de datos</dt><dd>{{ environment.configuration?.database_isolated === true ? 'Aislada' : 'No aplica para LIVE según el contrato' }}</dd></dl><p v-else class="muted">El endpoint solo informa el entorno seleccionado por Laravel; no reporta estado paralelo de LIVE.</p></article>
        </div>
        <section class="surface product-grid"><article v-for="product in [{key:'charter',label:'Charter',payment:'charter_payments'},{key:'empty_legs',label:'Empty Legs',payment:'empty_legs_payments'}]" :key="product.key"><h2>{{ product.label }}</h2><dl><dt>Producto configurado</dt><dd>{{ boolStatus(environment.products?.[product.key]) }}</dd><dt>Pagos disponibles</dt><dd>{{ boolStatus(environment.availability?.[product.payment]) }}</dd><dt>Modo de Stripe</dt><dd>{{ environment.stripe_mode_allowed?.toUpperCase() || 'No reportado' }}</dd><dt>Recuperación / anticipos / liquidaciones</dt><dd>No incluidos en el contrato de estado vigente</dd></dl><p v-if="environment.unavailable_reasons?.length" class="warning">{{ environment.unavailable_reasons.join(' · ') }}</p></article></section>
        <p class="notice">El modo lo selecciona Laravel. Esta pantalla es informativa y no cambia Stripe, la base de datos ni el modo de reservaciones existentes.</p>
      </template>
      <p v-else class="muted">Laravel no devolvió un estado de entorno compatible.</p>
    </section>

    <template v-else-if="tab === 'permissions'">
      <section class="layout">
        <aside class="surface">
          <h2>Administradores</h2>
          <input v-model="query" aria-label="Buscar administrador" placeholder="Buscar nombre, correo o ID">
          <button v-for="user in visibleUsers" :key="user.id" type="button" class="user" @click="selectUser(user)">
            <b>{{ user.name || 'Administrador' }}</b><small>#{{ user.id }} · {{ user.email || 'Sin correo' }}</small>
            <small :class="isActive(user) ? 'good' : 'bad'">{{ isActive(user) ? 'Activo' : 'Suspendido' }}</small>
          </button>
          <p v-if="!visibleUsers.length">No hay administradores en las páginas consultadas.</p>
        </aside>
        <article class="surface">
          <template v-if="selected">
            <h2>{{ selected.name || selected.email }} <small>· #{{ selected.id }}</small></h2>
            <label class="reason">Motivo obligatorio<textarea v-model="reason" minlength="8" maxlength="500" placeholder="Motivo de asignación o revocación"></textarea></label>
            <section v-for="(permissions, product) in groupedPermissions" :key="product" class="product">
              <h3>{{ productName(product) }}</h3>
              <p v-if="product === 'charter'" class="muted">Charter conserva sus mecanismos independientes; estos permisos no habilitan acciones Charter.</p>
              <div v-for="permission in permissions" :key="permissionCode(permission)" class="perm">
                <div><b>{{ permission.description || permissionCode(permission) }}</b><small>{{ permissionCode(permission) }} · {{ hasPermission(permissionCode(permission)) ? 'Asignado' : 'No asignado' }}</small></div>
                <button type="button" :disabled="busy || permission.product === 'charter' || !isActive(selected) || (hasPermission(permissionCode(permission)) ? !canRevokePermissions : !canAssignPermissions) || Number(selected.id) === ownId" @click="changePermission(permission)">{{ hasPermission(permissionCode(permission)) ? 'Revocar' : 'Asignar' }}</button>
              </div>
            </section>
            <p v-if="!canRevokePermissions" class="muted">Revocación bloqueada: Laravel no confirmó `can_revoke_financial_permissions` para esta sesión.</p>
            <p class="muted">Permisos asignados: {{ activeAssignments.length }} · Revocados: {{ revokedAssignments.length }}</p>
            <h3>Historial de asignaciones</h3>
            <div v-for="item in assignments" :key="item.id" class="audit-row">{{ item.permission?.code || item.permission_code }} · {{ item.is_active ? 'Asignado' : 'Revocado' }} · {{ actorName(item) }} · {{ date(item.revoked_at || item.granted_at || item.created_at) }} · {{ item.revoked_reason || item.reason || '—' }}</div>
            <h3>Auditoría del administrador</h3>
            <div v-for="entry in permissionAudit" :key="entry.id" class="audit-row">{{ entry.action }} · {{ entry.reason || '—' }} · {{ date(entry.created_at) }}</div>
          </template>
          <p v-else>Selecciona un administrador para consultar sus permisos y trazabilidad.</p>
        </article>
      </section>
    </template>

    <section v-else-if="tab === 'accounts' || tab === 'providers'" class="surface">
      <span class="badge">ENTORNO TEST</span>
      <p class="muted">Una autorización TEST no cambia reservaciones, aeronaves, publicaciones ni contratos LIVE.</p>
      <p v-if="tab === 'accounts' && !canReadAccounts || tab === 'providers' && !canReadProviders" class="muted">Laravel no confirmó capacidad de consulta para esta sección.</p>
      <input v-model="query" aria-label="Buscar cuenta" placeholder="Buscar por nombre, correo o ID">
      <label class="reason">Motivo obligatorio<textarea v-model="reason" minlength="5" maxlength="500" placeholder="Motivo de autorización o revocación"></textarea></label>
      <div class="table-wrap"><table><thead><tr><th>ID</th><th>Cuenta</th><th>Estado</th><th>TEST</th><th>Responsable</th><th>Motivo</th><th>Fecha</th><th>Acción</th></tr></thead><tbody>
        <tr v-for="candidate in (tab === 'accounts' ? accountCandidates : providerCandidates)" :key="candidate.id || candidate.provider_id">
          <td>{{ candidate.provider_id || candidate.id }}</td><td>{{ candidate.name || candidate.company_name || candidate.email || '—' }}</td><td>{{ candidate.status || candidate.estado || candidate.approval_status || '—' }}</td>
          <td>{{ (tab === 'accounts' ? testAccountForUser(candidate.id) : testProviderForId(candidate.provider_id || candidate.id))?.active ? 'Autorizado' : 'Sin autorización' }}</td>
          <td>{{ actorName(tab === 'accounts' ? testAccountForUser(candidate.id) || {} : testProviderForId(candidate.provider_id || candidate.id) || {}) }}</td>
          <td>{{ (tab === 'accounts' ? testAccountForUser(candidate.id) : testProviderForId(candidate.provider_id || candidate.id))?.reason || '—' }}</td>
          <td>{{ date((tab === 'accounts' ? testAccountForUser(candidate.id) : testProviderForId(candidate.provider_id || candidate.id))?.updated_at) }}</td>
          <td><button type="button" :disabled="busy || (tab === 'accounts' ? !(testAccountForUser(candidate.id)?.active ? canRevokeAccounts : canAuthorizeAccounts) : !(testProviderForId(candidate.provider_id || candidate.id)?.active ? canRevokeProviders : canAuthorizeProviders))" @click="changeTestAccess(tab === 'accounts' ? 'account' : 'provider', candidate, tab === 'accounts' ? testAccountForUser(candidate.id) : testProviderForId(candidate.provider_id || candidate.id))">{{ (tab === 'accounts' ? testAccountForUser(candidate.id) : testProviderForId(candidate.provider_id || candidate.id))?.active ? 'Revocar TEST' : 'Autorizar TEST' }}</button></td>
        </tr>
        <tr v-if="!(tab === 'accounts' ? accountCandidates : providerCandidates).length"><td colspan="8">Sin candidatos disponibles o sin acceso de consulta.</td></tr>
      </tbody></table></div>
    </section>

    <section v-else class="surface">
      <h2>Auditoría financiera</h2>
      <template v-if="canViewPermissions">
        <label>Auditoría de permisos de administrador<select :value="selected?.id || ''" @change="selectUser(users.find((user) => String(user.id) === $event.target.value) || null)"><option value="">Selecciona administrador</option><option v-for="user in users" :key="user.id" :value="user.id">{{ user.name }} · #{{ user.id }}</option></select></label>
        <div v-for="entry in permissionAudit" :key="`permission-${entry.id}`" class="audit-row">{{ entry.user?.name || selected?.name || 'Administrador' }} · {{ entry.action }} · {{ entry.reason || '—' }} · {{ date(entry.created_at) }}</div>
        <p v-if="selected && !permissionAudit.length">Sin eventos de permisos para este administrador.</p>
      </template>
      <section class="audit-section"><h3>Autorizaciones TEST</h3><p v-if="!canReadAccessAudit" class="muted">Laravel no confirmó la capacidad para consultar esta auditoría.</p><div v-for="entry in accessAudit" :key="`test-${entry.id}`" class="audit-row">{{ entry.admin?.name || entry.actor?.name || 'Administrador' }} · {{ entry.user?.name || entry.entity || '—' }} · {{ entry.action }} · {{ entry.reason || '—' }} · {{ date(entry.created_at) }}</div><p v-if="canReadAccessAudit && !accessAudit.length">No hay eventos de autorizaciones TEST.</p></section>
    </section>
  </main>
</template>

<style scoped>
.finance-access{min-height:100vh;max-width:none;margin:0;padding:22px clamp(14px,3vw,36px);color:#17243a;background:#f3f6fa;font:14px/1.45 Inter,system-ui,sans-serif}.hero{display:flex;justify-content:space-between;align-items:center;gap:18px;background:#fff;color:#17243a;padding:18px 22px;border:1px solid #dce5ed;border-left:4px solid #b99650;border-radius:12px}.hero h1{margin:.12rem 0;font-size:24px}.hero>div>p:last-child{margin:.2rem 0;color:#65758a}.hero-links{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.hero-links a{color:#17456b;text-decoration:none;font-weight:650}.eyebrow{margin:0;color:#947438;letter-spacing:.1em;font-size:10px;font-weight:750}.badge{display:inline-block;border-radius:999px;background:#e7f1fa;color:#12517c;padding:5px 11px;font-size:12px}.test-badge{background:#fff3d6;color:#875c00}.live-badge{background:#e9eef5;color:#34445a}.finance-access nav{display:flex;gap:7px;flex-wrap:wrap;margin:12px 0}.finance-access button,.related-links a{border:1px solid #cdd9e5;background:white;border-radius:7px;padding:7px 10px;color:#17456b;cursor:pointer;text-decoration:none}.finance-access button:disabled{opacity:.48;cursor:not-allowed}.finance-access nav .active{background:#17456b;color:white}.cards,.environment-grid,.product-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}.cards article,.surface,.environment-card{background:white;border:1px solid #dce5ed;border-radius:10px;padding:13px}.cards span,.cards strong{display:block}.cards strong{font-size:20px;margin-top:5px}.summary-environment{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px}.summary-environment span,.summary-environment strong{display:block}.summary-environment span{color:#65758a;font-size:12px}.environment-workspace{display:grid;gap:12px}.environment-card.selected{border-color:#b99650;box-shadow:inset 0 0 0 1px #b99650}.environment-card h2{display:inline-block;margin:4px 8px 4px 0;font-size:20px}.environment-card dl,.product-grid dl{display:grid;grid-template-columns:minmax(150px,1fr) 1fr;gap:5px 10px;margin:12px 0 0}.environment-card dt,.product-grid dt{color:#65758a}.environment-card dd,.product-grid dd{margin:0;font-weight:600}.product-grid{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.product-grid h2{margin:0;font-size:18px}.warning{padding:8px;background:#fff5df;color:#795500;border-radius:6px}.related-links{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px;color:#65758a}.layout{display:grid;grid-template-columns:270px 1fr;gap:12px}.user{display:flex;width:100%;flex-direction:column;text-align:left;margin:7px 0}.user small,.perm small{display:block;color:#65758a}.finance-access input,.finance-access textarea{box-sizing:border-box;width:100%;padding:9px;border:1px solid #cdd9e5;border-radius:7px}.reason{display:block;margin:10px 0}.reason textarea{display:block;min-height:58px;margin-top:5px}.product{margin-top:14px}.perm{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 2px;border-bottom:1px solid #e6edf3}.audit-row{padding:8px 2px;border-bottom:1px solid #e6edf3}.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;min-width:850px}th,td{text-align:left;padding:9px;border-bottom:1px solid #e6edf3}.error,.status-banner{background:#fff0ef;color:#84261e;padding:10px;border-radius:7px}.notice{background:#edf8f0;color:#215f35;padding:10px;border-radius:7px}.muted{color:#65758a}.good{color:#17643a!important}.bad{color:#9a342b!important}@media(max-width:760px){.layout{grid-template-columns:1fr}.hero{align-items:flex-start;flex-direction:column}.finance-access{padding:12px}.environment-card dl,.product-grid dl{grid-template-columns:1fr}.environment-card dd,.product-grid dd{margin-bottom:5px}}
</style>
