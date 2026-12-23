<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import RoleWorkspace from '../components/RoleWorkspace.vue'
import { roles } from '../data/platform'
import { resolveSection } from '../data/roleFlows'

const route = useRoute()

const routeToRole = {
  cliente: 'client',
  'cliente-detalle': 'client',
  'cliente-subdetalle': 'client',
  operador: 'operator',
  'operator-empty-legs': 'operator',
  'operator-empty-leg-bookings': 'operator',
  'operator-empty-leg-finances': 'operator',
  'operator-empty-leg-finances-overview': 'operator',
  'operator-empty-leg-operations': 'operator',
  crew: 'crew',
  admin: 'admin',
  'admin-empty-legs': 'admin',
  'admin-empty-leg-contracts': 'admin',
  'admin-empty-leg-operations': 'admin',
  'admin-empty-leg-bookings': 'admin',
  'admin-empty-leg-finances': 'admin',
  'admin-empty-leg-finance-resource': 'admin',
  'admin-empty-leg-charter-exceptions': 'admin',
  'admin-sobrecargo-bitacora': 'admin',
  'admin-incidencias-grupo': 'admin',
  'admin-incidencias-reporte': 'admin',
  'admin-incidencias-evidencias': 'admin',
  'admin-financial-permissions': 'admin',
  'admin-user-financial-permissions': 'admin',
  'admin-financial-permissions-audit': 'admin',
}

const activeRole = computed(() => routeToRole[route.name] ?? 'client')
const role = computed(() => roles.find((item) => item.id === activeRole.value) ?? roles[0])
const showEmptyLegBookings = computed(() =>
  [
    'operator-empty-leg-bookings',
    'admin-empty-leg-bookings',
  ].includes(route.name),
)
const showEmptyLegFinancial = computed(() => [
  'operator-empty-leg-finances-overview',
  'operator-empty-leg-finances',
  'admin-empty-leg-finances',
  'admin-empty-leg-finance-resource',
  'admin-empty-leg-charter-exceptions',
].includes(route.name))
const showEmptyLegOperations = computed(() => [
  'operator-empty-leg-operations',
  'admin-empty-leg-operations',
].includes(route.name))
const showEmptyLegContracts = computed(() => route.name === 'admin-empty-leg-contracts')
const section = computed(() => {
  if (route.name === 'admin-financial-permissions' || route.name === 'admin-user-financial-permissions' || route.name === 'admin-financial-permissions-audit') {
    return 'permisos-financieros'
  }
  if (showEmptyLegOperations.value) return 'empty-legs-operations'
  if (
    showEmptyLegBookings.value ||
    [
      'operator-empty-legs',
      'operator-empty-leg-finances',
      'operator-empty-leg-finances-overview',
      'operator-empty-leg-operations',
      'admin-empty-legs',
      'admin-empty-leg-contracts',
      'admin-empty-leg-operations',
      'admin-empty-leg-finances',
      'admin-empty-leg-finance-resource',
      'admin-empty-leg-charter-exceptions',
    ].includes(route.name)
  ) {
    return 'empty-legs'
  }

  const rawSection = String(route.params.section || '')

  if (activeRole.value === 'admin' && rawSection === 'dashboard') {
    return 'ejecutivo'
  }

  return resolveSection(activeRole.value, rawSection)
})
</script>

<template>
  <RoleWorkspace
    :active-role="activeRole"
    :role="role"
    :section="section"
    :show-empty-leg-bookings="showEmptyLegBookings"
    :show-empty-leg-financial="showEmptyLegFinancial"
    :show-empty-leg-operations="showEmptyLegOperations"
    :show-empty-leg-contracts="showEmptyLegContracts"
  />
</template>
