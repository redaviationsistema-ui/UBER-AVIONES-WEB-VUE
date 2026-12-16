/*----------------------------------------------------------------------------------------------*/
// VISTA DE COMPONENTE PRINCIPAL DEL PORTAL DE OPERADOR
/*----------------------------------------------------------------------------------------------*/    

import { defineAsyncComponent, defineComponent, provide } from 'vue'

const PortalOperadorAlertas = defineAsyncComponent(() => import('./secciones/PortalOperadorAlertas.vue'))
const PortalOperadorAeronavesSection = defineAsyncComponent(() => import('./secciones/PortalOperadorAeronavesSection.vue'))
const PortalOperadorConfiguracionSection = defineAsyncComponent(() => import('./secciones/PortalOperadorConfiguracionSection.vue'))
const PortalOperadorBloqueoOperativoSection = defineAsyncComponent(() => import('./secciones/PortalOperadorBloqueoOperativoSection.vue'))
const PortalOperadorCostosSection = defineAsyncComponent(() => import('./secciones/PortalOperadorCostosSection.vue'))
const PortalOperadorDashboardSection = defineAsyncComponent(() => import('./secciones/PortalOperadorDashboardSection.vue'))
const PortalOperadorDisponibilidadSection = defineAsyncComponent(() => import('./secciones/PortalOperadorDisponibilidadSection.vue'))
const PortalOperadorEmpresaSection = defineAsyncComponent(() => import('./secciones/PortalOperadorEmpresaSection.vue'))
const PortalOperadorHistorialSection = defineAsyncComponent(() => import('./secciones/PortalOperadorHistorialSection.vue'))
const PortalOperadorIncidenciasSection = defineAsyncComponent(() => import('./secciones/PortalOperadorIncidenciasSection.vue'))
const PortalOperadorOperacionesSection = defineAsyncComponent(() => import('./secciones/PortalOperadorOperacionesSection.vue'))
const PortalOperadorPagosSection = defineAsyncComponent(() => import('./secciones/PortalOperadorPagosSection.vue'))
const PortalOperadorReleaseProviderSection = defineAsyncComponent(() => import('./secciones/PortalOperadorReleaseProviderSection.vue'))
const PortalOperadorSolicitudesSection = defineAsyncComponent(() => import('./secciones/PortalOperadorSolicitudesSection.vue'))
const PortalOperadorTripulacionSection = defineAsyncComponent(() => import('./secciones/PortalOperadorTripulacionSection.vue'))
import {
  findOperatorRequestByIdentifier,
  hasOperatorTrackingActivity,
  matchesOperatorRequestIdentifier,
  normalizeOperatorTrackingStatus,
  parseOperationalDate,
  resolveOperatorRequestQueue,
  shouldKeepOperatorRealtimeRequestVisible,
  shouldShowRealtimeRequestInBanner,
  useOperatorPortalSetup,
} from './portalOperador.configuracion'

export {
  findOperatorRequestByIdentifier,
  hasOperatorTrackingActivity,
  matchesOperatorRequestIdentifier,
  normalizeOperatorTrackingStatus,
  parseOperationalDate,
  resolveOperatorRequestQueue,
  shouldKeepOperatorRealtimeRequestVisible,
  shouldShowRealtimeRequestInBanner,
}

export default defineComponent({
  name: 'PortalOperador',
  components: {
    PortalOperadorAlertas,
    PortalOperadorAeronavesSection,
    PortalOperadorBloqueoOperativoSection,
    PortalOperadorConfiguracionSection,
    PortalOperadorCostosSection,
    PortalOperadorDashboardSection,
    PortalOperadorDisponibilidadSection,
    PortalOperadorEmpresaSection,
    PortalOperadorHistorialSection,
    PortalOperadorIncidenciasSection,
    PortalOperadorOperacionesSection,
    PortalOperadorPagosSection,
    PortalOperadorReleaseProviderSection,
    PortalOperadorSolicitudesSection,
    PortalOperadorTripulacionSection,
  },
  props: {
    section: { type: String, required: true },
  },
  setup(props) {
    const portal = useOperatorPortalSetup(props)

    provide('operatorPortalContext', portal)

    return portal
  },
})
