<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { emptyLegApi } from './emptyLegApi'
import AirportPicker from '../portal/secciones/AircraftBaseAirportPicker.vue'
import TimezoneCombobox from './TimezoneCombobox.vue'
import {
  currencies,
  fromMinor,
  money,
  toMinor,
  toUtc,
  toWallTime,
  validZone,
} from './emptyLegFields'

const props = defineProps({
  leg: { type: Object, default: null },
  fleet: { type: Array, required: true },
  zones: { type: Map, required: true },
  timezones: { type: Array, default: () => [] },
  timezonesLoading: Boolean,
  timezonesUnavailable: Boolean,
  testInventory: { type: Object, default: null },
  providerCapabilities: { type: Object, default: null },
  busy: Boolean,
  errors: { type: Object, required: true },
})
const emit = defineEmits(['save'])
const publication = props.leg?.publication
const origin = ref(props.leg?.origin_airport ?? null)
const destination = ref(props.leg?.destination_airport ?? null)
const zoneFor = (airport) => {
  if (!airport) return ''
  const airportZone = Object.hasOwn(airport, 'catalog_timezone')
    ? airport.catalog_timezone
    : airport.timezone
  return validZone(airportZone) || validZone(props.zones.get(airport.id))
}
const originZone = ref(validZone(props.leg?.origin_timezone) || zoneFor(origin.value))
const destinationZone = ref(
  validZone(props.leg?.destination_timezone) || zoneFor(destination.value),
)
const originZoneAutomatic = ref(
  Boolean(originZone.value) && originZone.value === zoneFor(origin.value),
)
const destinationZoneAutomatic = ref(
  Boolean(destinationZone.value) && destinationZone.value === zoneFor(destination.value),
)
const timezoneOptions = computed(() =>
  props.timezones.map((zone) => {
    const segments = zone.split('/')
    const region = segments.slice(0, -1).join(' ')
    const airport = props.zones.citiesByTimezone?.get(zone)
    let localizedName = ''
    try {
      localizedName =
        new Intl.DateTimeFormat(document.documentElement.lang || 'es-MX', {
          timeZone: zone,
          timeZoneName: 'longGeneric',
        })
          .formatToParts()
          .find((part) => part.type === 'timeZoneName')?.value || ''
    } catch {
      // Fall back to the location portion below when Intl cannot format this identifier.
    }
    const label = airport?.city || localizedName || (segments.at(-1) || zone).replaceAll('_', ' ')
    return {
      value: zone,
      label: airport?.country ? `${label}, ${airport.country}` : label,
      country: airport?.country || '',
      searchText: `${zone} ${region} ${airport?.city || ''} ${airport?.country || ''} ${localizedName}`,
    }
  }),
)

const form = reactive({
  aircraft_id: props.leg?.aircraft.id ?? '',
  departure_at: toWallTime(props.leg?.departure_at, originZone.value),
  arrival_at: toWallTime(props.leg?.arrival_at, destinationZone.value),
  booking_deadline_at: toWallTime(publication?.booking_deadline_at, originZone.value),
  offered_seats: publication?.offered_seats ?? 1,
  price: publication ? fromMinor(publication.price_per_seat_minor, publication.currency) : '',
  currency: publication?.currency ?? 'MXN',
  deposit_percent: publication?.deposit_percent ?? 50,
})
const originalInstants = {
  departure_at: props.leg?.departure_at || '',
  arrival_at: props.leg?.arrival_at || '',
  booking_deadline_at: publication?.booking_deadline_at || '',
}
const baselineWalls = reactive({
  departure_at: form.departure_at,
  arrival_at: form.arrival_at,
  booking_deadline_at: form.booking_deadline_at,
})
const baselineZones = reactive({
  departure_at: originZone.value,
  arrival_at: destinationZone.value,
  booking_deadline_at: originZone.value,
})
const localErrors = ref({})
const allowedScopes = computed(() => Array.isArray(props.providerCapabilities?.allowed_scopes)
  ? props.providerCapabilities.allowed_scopes
  : props.testInventory ? ['test'] : props.fleet.length ? ['live'] : [])
const publicationScope = ref(props.leg
  ? (props.leg.is_test === true ? 'test' : 'live')
  : allowedScopes.value.length === 1 ? allowedScopes.value[0] : '')
const selectedAircraft = computed(() =>
  props.fleet.find((aircraft) => aircraft.id === form.aircraft_id),
)
const sourceAircraft = computed(() => props.testInventory?.source_aircraft || [])
const sourceAircraftId = ref('')
const selectedTestSourceAircraft = computed(() => sourceAircraft.value.find(
  (aircraft) => Number(aircraft.id) === Number(sourceAircraftId.value),
))
const selectedSourceImage = computed(() => {
  const images = selectedTestSourceAircraft.value?.images || []
  return images.find((image) => image.is_main)?.image_url || images[0]?.image_url || ''
})
const selectedLiveImage = computed(() => {
  const images = selectedAircraft.value?.images || []
  return images.find((image) => image.is_main)?.image_url || images[0]?.image_url || ''
})
const aircraftStatus = ref(null)
const financialEnvironment = ref(props.testInventory?.financial_environment
  ? {
      stripe_mode: props.testInventory.financial_environment.stripe_mode,
      provider_authorized_scope: props.providerCapabilities?.allowed_scopes?.length > 1 ? 'both' : props.testInventory.provider_authorized_scope,
      scope_compatible: true,
      product_configuration: props.testInventory.financial_environment.product_configuration,
      publication_eligibility: null,
      payments_available: props.testInventory.financial_environment.payments_available,
      payments_enabled: props.testInventory.financial_environment.payments_enabled,
      mode_payments_enabled: props.testInventory.financial_environment.mode_payments_enabled,
      stripe: {
        credentials_compatible: props.testInventory.financial_environment.credentials_compatible,
        webhook_configured: props.testInventory.financial_environment.webhook_configured,
        connectivity_verified: props.testInventory.financial_environment.connectivity_verified,
      },
      unavailable_reasons: props.testInventory.financial_environment.unavailable_reasons || [],
    }
  : null)
const financialEnvironmentState = ref(props.testInventory ? 'loaded' : 'idle')
const financialEnvironmentError = ref('')
const authorizedTestProvider = computed(() => props.providerCapabilities?.test?.authorized === true
  || props.testInventory?.provider_authorized_scope === 'test'
  || props.testInventory?.provider_authorized_scope === 'both')
const testGeneratorAvailable = computed(() => authorizedTestProvider.value
  && props.testInventory?.generator_available === true && sourceAircraft.value.length > 0)
const selectedTestReferenceEligible = computed(() => selectedTestSourceAircraft.value?.test_reference_eligible === true
  || selectedTestSourceAircraft.value?.publication_eligibility?.aircraft_preflight_eligible === true)
let financialRequestId = 0
watch(
  [selectedAircraft, publicationScope, selectedTestSourceAircraft],
  async ([aircraft, scope, testSourceAircraft], _, onCleanup) => {
    if (scope === 'test') {
      financialEnvironmentError.value = ''
      if (props.testInventory?.financial_environment) {
        financialEnvironment.value = {
          stripe_mode: 'test',
          aircraft_scope: 'test',
          provider_authorized_scope: props.providerCapabilities?.allowed_scopes?.length > 1 ? 'both' : 'test',
          scope_compatible: authorizedTestProvider.value,
          product_configuration: props.testInventory.financial_environment.product_configuration,
          publication_eligibility: testSourceAircraft?.publication_eligibility || null,
          payments_available: props.testInventory.financial_environment.payments_available,
          payments_enabled: props.testInventory.financial_environment.payments_enabled,
          mode_payments_enabled: props.testInventory.financial_environment.mode_payments_enabled,
          stripe: {
            credentials_compatible: props.testInventory.financial_environment.credentials_compatible,
            webhook_configured: props.testInventory.financial_environment.webhook_configured,
            connectivity_verified: props.testInventory.financial_environment.connectivity_verified,
          },
          unavailable_reasons: props.testInventory.financial_environment.unavailable_reasons || [],
        }
        financialEnvironmentState.value = 'loaded'
      } else financialEnvironmentState.value = 'idle'
      return
    }
    if (scope !== 'live' || !allowedScopes.value.includes('live')) {
      financialEnvironment.value = null
      financialEnvironmentState.value = 'idle'
      return
    }
    let current = true
    const requestId = ++financialRequestId
    onCleanup(() => {
      current = false
    })
    aircraftStatus.value = null
    financialEnvironment.value = null
    financialEnvironmentError.value = ''
    financialEnvironmentState.value = aircraft ? 'loading' : 'idle'
    if (!aircraft) return
    const statusPromise = emptyLegApi.aircraftStatus(aircraft.id).catch(() => null)
    try {
      const response = await emptyLegApi.financialEnvironment(aircraft.id)
      if (current && requestId === financialRequestId) {
        financialEnvironment.value = response.financial_environment
        financialEnvironmentState.value = 'loaded'
      }
    } catch (error) {
      if (current && requestId === financialRequestId) {
        financialEnvironmentState.value = 'error'
        const status = Number(error?.status)
        financialEnvironmentError.value = status === 401
          ? 'Tu sesión no está autorizada. Inicia sesión nuevamente.'
          : status === 403
            ? 'Laravel rechazó el acceso del proveedor a esta aeronave.'
            : status === 404
              ? 'Laravel no encontró esta aeronave o no pertenece a tu cuenta.'
              : status === 503
                ? 'El servicio de entorno financiero no está disponible temporalmente.'
                : 'No se pudo consultar el entorno financiero. Comprueba tu conexión e inténtalo de nuevo.'
      }
    }
    const status = await statusPromise
    if (current && requestId === financialRequestId) aircraftStatus.value = status
  },
  { immediate: true },
)
watch(publicationScope, (scope, previousScope) => {
  if (scope === previousScope || props.leg) return
  form.aircraft_id = ''
  sourceAircraftId.value = ''
  // The scope watcher below supplies TEST readiness directly from Laravel's
  // test-inventory contract; clearing it here would erase that result.
  if (scope !== 'test') financialEnvironment.value = null
  financialEnvironmentError.value = ''
})
function retryFinancialEnvironment() {
  const aircraft = selectedAircraft.value
  if (!aircraft) return
  financialEnvironmentState.value = 'loading'
  financialEnvironmentError.value = ''
  const requestId = ++financialRequestId
  emptyLegApi.financialEnvironment(aircraft.id).then((response) => {
    if (requestId !== financialRequestId) return
    financialEnvironment.value = response.financial_environment
    financialEnvironmentState.value = 'loaded'
  }).catch((error) => {
    if (requestId !== financialRequestId) return
    financialEnvironmentState.value = 'error'
    const status = Number(error?.status)
    financialEnvironmentError.value = status === 401 ? 'Tu sesión no está autorizada. Inicia sesión nuevamente.'
      : status === 403 ? 'Laravel rechazó el acceso del proveedor a esta aeronave.'
        : status === 404 ? 'Laravel no encontró esta aeronave o no pertenece a tu cuenta.'
          : status === 503 ? 'El servicio de entorno financiero no está disponible temporalmente.'
            : 'No se pudo consultar el entorno financiero. Comprueba tu conexión e inténtalo de nuevo.'
  })
}
const scopeLabel = (scope) => ({ live: 'LIVE', test: 'TEST', test_revoked: 'TEST (autorización revocada)' }[scope] || 'No confirmado')
const boolLabel = (value, yes, no = 'No') => value === true ? yes : value === false ? no : 'No confirmado'
const confirmedTest = computed(() => publicationScope.value === 'test'
  && allowedScopes.value.includes('test') && authorizedTestProvider.value
  && financialEnvironment.value?.stripe_mode === 'test' && financialEnvironment.value?.scope_compatible === true)
const confirmedLive = computed(() => publicationScope.value === 'live'
  && allowedScopes.value.includes('live') && financialEnvironment.value?.stripe_mode === 'live'
  && financialEnvironment.value?.scope_compatible === true)

const minorPrice = computed(() => toMinor(form.price, form.currency))
const validDeposit = computed(
  () =>
    Number.isInteger(form.deposit_percent) &&
    form.deposit_percent >= 0 &&
    form.deposit_percent <= 100,
)
const deposit = computed(() =>
  minorPrice.value !== null && validDeposit.value
    ? (BigInt(form.deposit_percent) * BigInt(minorPrice.value) + 50n) / 100n
    : null,
)
const potential = computed(() =>
  Number.isSafeInteger(form.offered_seats) && minorPrice.value
    ? BigInt(form.offered_seats) * BigInt(minorPrice.value)
    : null,
)
const totalDeposit = computed(() =>
  deposit.value !== null && Number.isSafeInteger(form.offered_seats) && form.offered_seats > 0
    ? BigInt(form.offered_seats) * deposit.value
    : null,
)
const balance = computed(() =>
  minorPrice.value !== null && deposit.value !== null
    ? BigInt(minorPrice.value) - deposit.value
    : null,
)
const duration = computed(() => {
  if (!form.departure_at || !form.arrival_at || !originZone.value || !destinationZone.value)
    return null
  try {
    const start = Date.parse(toUtc(form.departure_at, originZone.value))
    const end = Date.parse(toUtc(form.arrival_at, destinationZone.value))
    return end > start ? end - start : null
  } catch {
    return null
  }
})
const durationLabel = computed(() =>
  duration.value === null
    ? '—'
    : `${Math.floor(duration.value / 3600000)} h ${Math.floor(duration.value / 60000) % 60} min`,
)
const errorFor = (field) => localErrors.value[field] || props.errors[field]?.[0]
function selectAirport(side, airport) {
  const selection = side === 'origin' ? origin : destination
  const zone = side === 'origin' ? originZone : destinationZone
  selection.value = airport
  zone.value = zoneFor(airport)
  if (side === 'origin') originZoneAutomatic.value = Boolean(zone.value)
  else destinationZoneAutomatic.value = Boolean(zone.value)
  fillExistingTime(side)
}

function selectZone(side, value) {
  if (side === 'origin') {
    originZone.value = value
    originZoneAutomatic.value = false
  } else {
    destinationZone.value = value
    destinationZoneAutomatic.value = false
  }
  fillExistingTime(side)
}

function fillExistingTime(side) {
  if (side === 'origin') {
    if (!form.departure_at) {
      form.departure_at = toWallTime(props.leg?.departure_at, originZone.value)
      baselineWalls.departure_at = form.departure_at
      baselineZones.departure_at = originZone.value
    }
    if (!form.booking_deadline_at) {
      form.booking_deadline_at = toWallTime(publication?.booking_deadline_at, originZone.value)
      baselineWalls.booking_deadline_at = form.booking_deadline_at
      baselineZones.booking_deadline_at = originZone.value
    }
  } else {
    if (!form.arrival_at) {
      form.arrival_at = toWallTime(props.leg?.arrival_at, destinationZone.value)
      baselineWalls.arrival_at = form.arrival_at
      baselineZones.arrival_at = destinationZone.value
    }
  }
}

function save(event) {
  if (props.busy) return
  const errors = {}
  const timestamps = {}
  if (confirmedLive.value && !selectedAircraft.value) errors.aircraft_id = 'Selecciona una aeronave de tu flota.'
  if (confirmedTest.value && !props.leg && !selectedTestSourceAircraft.value) errors.aircraft_reference_id = 'Selecciona una aeronave real de tu flota para la representación TEST.'
  if (confirmedTest.value && !props.leg && !testGeneratorAvailable.value) errors.aircraft_reference_id = 'La generación TEST no está disponible en Laravel.'
  if (confirmedTest.value && event.submitter?.value === 'publish' && !selectedTestReferenceEligible.value) errors.aircraft_reference_id = 'La aeronave no superó el preflight TEST requerido para publicar.'
  if (!confirmedTest.value && !confirmedLive.value) errors.aircraft_id = 'Confirma el ámbito de la aeronave con Laravel antes de guardar.'
  if (!origin.value?.id) errors.origin_airport_id = 'Selecciona un aeropuerto del catálogo.'
  if (!destination.value?.id)
    errors.destination_airport_id = 'Selecciona un aeropuerto del catálogo.'
  if (origin.value?.id && origin.value.id === destination.value?.id) {
    errors.destination_airport_id = 'El destino debe ser distinto del origen.'
  }
  for (const [field, zone] of [
    ['departure_at', originZone],
    ['arrival_at', destinationZone],
    ['booking_deadline_at', originZone],
  ]) {
    try {
      if (!zone.value) throw new Error('Selecciona la zona horaria del aeropuerto.')
      timestamps[field] =
        originalInstants[field] &&
        form[field] === baselineWalls[field] &&
        zone.value === baselineZones[field]
          ? new Date(originalInstants[field]).toISOString()
          : toUtc(form[field], zone.value.trim())
    } catch (error) {
      errors[field] = error.message
    }
  }
  if (timestamps.departure_at && Date.parse(timestamps.departure_at) <= Date.now()) {
    errors.departure_at = 'La salida debe estar en el futuro.'
  }
  if (timestamps.arrival_at && timestamps.arrival_at <= timestamps.departure_at) {
    errors.arrival_at = 'La llegada debe ser posterior a la salida.'
  }
  if (
    timestamps.booking_deadline_at &&
    (timestamps.booking_deadline_at >= timestamps.departure_at ||
      Date.parse(timestamps.booking_deadline_at) <= Date.now())
  ) {
    errors.booking_deadline_at = 'El cierre debe ser futuro y anterior a la salida.'
  }
  if (
    !Number.isInteger(form.offered_seats) ||
    form.offered_seats < 1 ||
    (confirmedTest.value && !props.leg && selectedTestSourceAircraft.value && form.offered_seats > selectedTestSourceAircraft.value.capacity) ||
    (confirmedLive.value && selectedAircraft.value && form.offered_seats > selectedAircraft.value.capacity)
  ) {
    errors.offered_seats = 'Indica un cupo válido para la aeronave seleccionada.'
  }
  if (!minorPrice.value)
    errors.price_per_seat_minor = 'Indica un precio mayor que cero con decimales válidos.'
  if (!validDeposit.value) {
    errors.deposit_percent = 'Indica un porcentaje entero de 0 a 100.'
  }
  localErrors.value = errors
  if (Object.keys(errors).length) return

  emit(
    'save',
    {
      ...(confirmedTest.value && !props.leg
        ? { aircraft_reference_id: Number(sourceAircraftId.value) }
        : { aircraft_id: selectedAircraft.value.id }),
      origin_airport_id: Number(origin.value.id),
      destination_airport_id: Number(destination.value.id),
      origin_timezone: originZone.value,
      destination_timezone: destinationZone.value,
      ...timestamps,
      offered_seats: form.offered_seats,
      price_per_seat_minor: minorPrice.value,
      currency: form.currency,
      deposit_percent: form.deposit_percent,
    },
    event.submitter?.value === 'publish',
  )
}
</script>

<template>
  <form class="el-edit-form" novalidate @submit.prevent="save">
    <fieldset class="el-aircraft-fields" :disabled="busy">
      <legend>Aeronave</legend>
      <label v-if="!props.leg && allowedScopes.length > 1">
        Tipo de publicación
        <select v-model="publicationScope" name="publication_scope">
          <option value="">Selecciona ámbito</option>
          <option v-if="allowedScopes.includes('live')" value="live">Comercial LIVE</option>
          <option v-if="allowedScopes.includes('test')" value="test">Prueba TEST</option>
        </select>
      </label>
      <p v-if="!allowedScopes.length" class="el-financial-environment__error" role="alert">
        Laravel no habilitó un ámbito de publicación para este proveedor:
        {{ (providerCapabilities?.unavailable_reasons?.live || []).concat(providerCapabilities?.unavailable_reasons?.test || []).join(', ') || 'sin motivo confirmado' }}
      </p>
      <label v-if="publicationScope === 'live'">
        Aeronave de tu flota
        <select
          v-model="form.aircraft_id"
          name="aircraft_id"
          :aria-invalid="Boolean(errorFor('aircraft_id'))"
        >
          <option disabled value="">Selecciona una aeronave</option>
          <option v-for="aircraft in fleet" :key="aircraft.id" :value="aircraft.id">
            {{ aircraft.manufacturer }} {{ aircraft.model }} · {{ aircraft.registration || 'Matrícula pendiente' }} ·
            {{ aircraft.capacity }} plazas · {{ aircraft.category }}
          </option>
        </select>
        <small v-if="errorFor('aircraft_id')" class="el-error">{{ errorFor('aircraft_id') }}</small>
        <img
          v-if="selectedLiveImage"
          class="el-aircraft-selection-image"
          :src="selectedLiveImage"
          alt="Imagen autorizada de la aeronave seleccionada"
        />
      </label>
      <div v-if="confirmedTest" class="el-test-inventory-summary">
        <strong>Aeronave de tu flota para la representación TEST</strong>
        <label v-if="sourceAircraft.length">
          Aeronave registrada
          <select v-model="sourceAircraftId" name="aircraft_reference_id" :aria-invalid="Boolean(errorFor('aircraft_reference_id'))">
            <option value="">Selecciona una aeronave de tu flota</option>
            <option v-for="aircraft in sourceAircraft" :key="aircraft.id" :value="aircraft.id">
              #{{ aircraft.id }} · {{ aircraft.manufacturer || 'Fabricante no indicado' }} {{ aircraft.model }} · {{ aircraft.registration || 'Matrícula no indicada' }} · {{ aircraft.category || 'Categoría no indicada' }} · {{ aircraft.capacity }} plazas
            </option>
          </select>
          <small v-if="errorFor('aircraft_reference_id')" class="el-error">{{ errorFor('aircraft_reference_id') }}</small>
        </label>
        <p v-else-if="props.testInventory?.source_aircraft_status === 'empty'">Laravel confirmó que no hay aeronaves registradas para este proveedor.</p>
        <p v-else-if="props.testInventory?.source_aircraft_available === false">Laravel no pudo consultar la flota por un problema del esquema de aeronaves.</p>
        <p v-else>No hay aeronaves reales devueltas por Laravel.</p>
        <dl v-if="selectedTestSourceAircraft" class="el-test-source-summary">
          <div><dt>Fabricante y modelo</dt><dd>{{ selectedTestSourceAircraft.manufacturer || '—' }} {{ selectedTestSourceAircraft.model }}</dd></div>
          <div><dt>Capacidad</dt><dd>{{ selectedTestSourceAircraft.capacity }} pasajeros</dd></div>
          <div><dt>Categoría</dt><dd>{{ selectedTestSourceAircraft.category || '—' }}</dd></div>
          <div><dt>Alcance / velocidad</dt><dd>{{ selectedTestSourceAircraft.range_km ?? '—' }} km / {{ selectedTestSourceAircraft.speed_kmh ?? '—' }} km/h</dd></div>
          <div v-if="selectedTestSourceAircraft.test_representation"><dt>Representación TEST reutilizable</dt><dd>#{{ selectedTestSourceAircraft.test_representation.id }} · {{ selectedTestSourceAircraft.test_representation.manufacturer }} {{ selectedTestSourceAircraft.test_representation.model }}</dd></div>
        </dl>
        <img
          v-if="selectedSourceImage"
          class="el-aircraft-selection-image"
          :src="selectedSourceImage"
          alt="Imagen autorizada de la aeronave de referencia"
        />
        <p>Laravel generará o reutilizará una representación TEST aislada; no modificará ni bloqueará la aeronave comercial original.</p>
      </div>
      <p v-if="selectedAircraft && !confirmedTest" class="el-muted">
        {{ aircraftStatus?.operationalStatus }}
        {{ aircraftStatus?.approved === false ? 'Aprobación de aeronave pendiente.' : '' }}
        La disponibilidad se comprueba al publicar.
      </p>
      <p v-if="publicationScope === 'live' && !fleet.length" class="el-muted">
        Laravel no devolvió aeronaves comerciales para este proveedor. El formulario no reclasifica ni genera aeronaves LIVE.
      </p>
    </fieldset>

    <section class="el-financial-environment" aria-labelledby="el-financial-environment-title" aria-live="polite">
      <div class="el-financial-environment__heading">
        <h3 id="el-financial-environment-title">Entorno financiero</h3>
      </div>
      <p v-if="publicationScope === 'live' && !selectedAircraft" class="el-muted">Selecciona una aeronave para consultar el entorno confirmado por Laravel.</p>
      <p v-else-if="!publicationScope && allowedScopes.length > 1" class="el-muted">Selecciona LIVE o TEST. Laravel verificará el ámbito de la aeronave o referencia al guardar.</p>
      <strong v-else-if="financialEnvironmentState === 'loading'">Consultando entorno financiero…</strong>
      <div v-else-if="financialEnvironmentState === 'error'" class="el-financial-environment__error" role="alert">
        <strong>Error de consulta</strong>
        <p>{{ financialEnvironmentError }}</p>
        <button type="button" @click="retryFinancialEnvironment">Reintentar consulta</button>
      </div>
      <template v-else-if="financialEnvironment">
        <h4>{{ financialEnvironment.stripe_mode === 'live' ? 'Publicación comercial — Stripe LIVE' : financialEnvironment.stripe_mode === 'test' ? 'Publicación de prueba — Stripe TEST' : 'Ámbito financiero no disponible' }}</h4>
        <p v-if="financialEnvironment.stripe_mode === 'test'">Los pagos son simulados y no generan cargos reales.</p>
        <dl class="el-financial-environment__details">
          <div><dt>Clasificación de aeronave</dt><dd>{{ scopeLabel(financialEnvironment.aircraft_scope) }}</dd></div>
          <div><dt>Ámbito autorizado del proveedor</dt><dd>{{ scopeLabel(financialEnvironment.provider_authorized_scope) }}</dd></div>
          <div><dt>Compatibilidad</dt><dd>{{ boolLabel(financialEnvironment.scope_compatible, 'Compatible', 'Incompatible') }}</dd></div>
          <div><dt>Configuración de producto</dt><dd>{{ boolLabel(financialEnvironment.product_configuration?.bookings_enabled && financialEnvironment.product_configuration?.payments_enabled && financialEnvironment.product_configuration?.mode_payments_enabled, 'Compatible', 'Incompleta') }}</dd></div>
          <div><dt>Pagos disponibles según configuración</dt><dd>{{ boolLabel(financialEnvironment.payments_available, 'Disponibles', 'No disponibles') }}</dd></div>
          <div><dt>Credenciales compatibles</dt><dd>{{ boolLabel(financialEnvironment.stripe?.credentials_compatible, 'Sí', 'No') }}</dd></div>
          <div><dt>Webhook configurado</dt><dd>{{ boolLabel(financialEnvironment.stripe?.webhook_configured, 'Sí', 'No') }}</dd></div>
          <div><dt>Conectividad con Stripe</dt><dd>{{ boolLabel(financialEnvironment.stripe?.connectivity_verified, 'Verificada', 'Pendiente') }}</dd></div>
          <div><dt>Preflight de aeronave</dt><dd>{{ selectedTestSourceAircraft ? boolLabel(selectedTestSourceAircraft.publication_eligibility?.aircraft_preflight_eligible, 'Elegible preliminarmente', 'No elegible') : confirmedTest ? 'Selecciona aeronave' : boolLabel(financialEnvironment.publication_eligibility?.aircraft_preflight_eligible, 'Elegible preliminarmente', 'No elegible') }}</dd></div>
        </dl>
        <p v-if="financialEnvironment.scope_compatible === false" class="el-financial-environment__error">Ámbito incompatible; Laravel no permite cambiarlo desde este formulario.</p>
        <div v-if="confirmedTest" class="el-test-reference">
          <h5>Generación TEST con aeronave de referencia</h5>
          <p v-if="!testGeneratorAvailable" class="el-financial-environment__error">
            Puedes consultar las aeronaves de tu flota. La creación de publicaciones TEST todavía requiere completar la configuración del backend.
            <span v-if="props.testInventory?.generation_unavailable_reasons?.length"> {{ props.testInventory.generation_unavailable_reasons.join(', ') }}</span>
          </p>
          <p>Se copiarán solo datos técnicos permitidos e imágenes marcadas como visibles. No se copian documentos, suscripciones, contratos ni datos comerciales.</p>
        </div>
        <p class="el-muted">La configuración y conectividad no representan una autorización de pago para una reservación; el pago se confirma por separado en el flujo de reserva.</p>
        <p v-if="financialEnvironment.payments_available === false" class="el-muted">Pagos no disponibles. La disponibilidad financiera es independiente del guardado comercial y la publicación definitiva se valida en Laravel.</p>
        <p v-if="financialEnvironment.publication_eligibility?.aircraft_preflight_eligible === true">Preflight preliminar superado. Laravel aún debe validar ruta, horarios y demás reglas al guardar o publicar; esto no garantiza aprobación definitiva.</p>
        <p v-else-if="financialEnvironment.publication_eligibility?.aircraft_preflight_eligible === false">El preflight preliminar no es elegible: {{ financialEnvironment.publication_eligibility.reason_codes?.join(', ') || 'Laravel no indicó motivos.' }}</p>
        <ul v-if="financialEnvironment.unavailable_reasons?.length" class="el-financial-environment__reasons">
          <li v-for="reason in financialEnvironment.unavailable_reasons" :key="reason">{{ reason }}</li>
        </ul>
      </template>
    </section>

    <fieldset :disabled="busy">
      <legend>Ruta y horarios</legend>
      <div class="el-route-columns">
        <section class="el-route-column" aria-labelledby="el-origin-heading">
          <h3 id="el-origin-heading">Origen</h3>
          <AirportPicker
            label="Aeropuerto de origen"
            :model-value="origin"
            :error="errorFor('origin_airport_id')"
            @update:model-value="selectAirport('origin', $event)"
          />
          <label class="el-zone-field">
            Zona horaria local
            <TimezoneCombobox
              :model-value="originZone"
              :options="timezoneOptions"
              :date="form.departure_at"
              label="Zona horaria de origen"
              :loading="timezonesLoading"
              :unavailable="timezonesUnavailable"
              :automatic="originZoneAutomatic"
              @update:model-value="selectZone('origin', $event)"
            />
            <small v-if="!originZone && !timezonesUnavailable">Selecciona la zona horaria</small>
          </label>
          <label>
            Fecha y hora de salida
            <input
              v-model="form.departure_at"
              type="datetime-local"
              step="1"
              name="departure_at"
              :aria-invalid="Boolean(errorFor('departure_at'))"
            />
            <small v-if="errorFor('departure_at')" class="el-error">{{
              errorFor('departure_at')
            }}</small>
          </label>
        </section>

        <section class="el-route-column" aria-labelledby="el-destination-heading">
          <h3 id="el-destination-heading">Destino</h3>
          <AirportPicker
            label="Aeropuerto de destino"
            :model-value="destination"
            :error="errorFor('destination_airport_id')"
            @update:model-value="selectAirport('destination', $event)"
          />
          <label class="el-zone-field">
            Zona horaria local
            <TimezoneCombobox
              :model-value="destinationZone"
              :options="timezoneOptions"
              :date="form.arrival_at"
              label="Zona horaria de destino"
              :loading="timezonesLoading"
              :unavailable="timezonesUnavailable"
              :automatic="destinationZoneAutomatic"
              @update:model-value="selectZone('destination', $event)"
            />
            <small v-if="!destinationZone && !timezonesUnavailable"
              >Selecciona la zona horaria</small
            >
          </label>
          <label>
            Fecha y hora de llegada
            <input
              v-model="form.arrival_at"
              type="datetime-local"
              step="1"
              name="arrival_at"
              :aria-invalid="Boolean(errorFor('arrival_at'))"
            />
            <small v-if="errorFor('arrival_at')" class="el-error">{{
              errorFor('arrival_at')
            }}</small>
          </label>
        </section>
      </div>

      <div class="el-schedule-summary">
        <div class="el-duration-summary">
          <span>Duración estimada</span>
          <strong>{{ durationLabel }}</strong>
        </div>
        <label>
          Cierre de reservaciones
          <input
            v-model="form.booking_deadline_at"
            type="datetime-local"
            step="1"
            name="booking_deadline_at"
            :aria-invalid="Boolean(errorFor('booking_deadline_at'))"
          />
          <small v-if="errorFor('booking_deadline_at')" class="el-error">{{
            errorFor('booking_deadline_at')
          }}</small>
          <small v-else>Hora local del origen</small>
        </label>
      </div>
    </fieldset>

    <fieldset :disabled="busy">
      <legend>Información comercial</legend>
      <div class="el-grid">
        <label>
          Asientos ofrecidos
          <input
            v-model.number="form.offered_seats"
            name="offered_seats"
            type="number"
            min="1"
            :max="selectedAircraft?.capacity"
          />
          <small v-if="errorFor('offered_seats')" class="el-error">{{
            errorFor('offered_seats')
          }}</small>
        </label>
        <label>
          Precio por asiento
          <input
            v-model="form.price"
            name="price_per_seat_minor"
            inputmode="decimal"
            placeholder="2450.00"
          />
          <small v-if="errorFor('price_per_seat_minor')" class="el-error">{{
            errorFor('price_per_seat_minor')
          }}</small>
        </label>
        <label>
          Moneda
          <select v-model="form.currency" name="currency">
            <option v-if="!currencies.includes(form.currency)" :value="form.currency">
              {{ form.currency }}
            </option>
            <option v-for="currency in currencies" :key="currency">{{ currency }}</option>
          </select>
          <small v-if="errorFor('currency')" class="el-error">{{ errorFor('currency') }}</small>
        </label>
        <label>
          Anticipo (%)
          <input
            v-model.number="form.deposit_percent"
            name="deposit_percent"
            type="number"
            min="0"
            max="100"
          />
          <small v-if="errorFor('deposit_percent')" class="el-error">{{
            errorFor('deposit_percent')
          }}</small>
        </label>
      </div>
    </fieldset>

    <section class="el-commercial-summary" aria-label="Resumen comercial">
      <div>
        <span>Anticipo por asiento</span
        ><strong>{{ deposit !== null ? money(deposit, form.currency) : '—' }}</strong>
      </div>
      <div>
        <span>Saldo por asiento</span
        ><strong>{{ balance !== null ? money(balance, form.currency) : '—' }}</strong>
      </div>
      <div>
        <span>Valor total de asientos</span
        ><strong>{{
          potential !== null && potential > 0n ? money(potential, form.currency) : '—'
        }}</strong>
      </div>
      <div>
        <span>Anticipo total</span
        ><strong>{{
          totalDeposit !== null ? money(totalDeposit, form.currency) : '—'
        }}</strong>
      </div>
    </section>

    <p v-if="Object.keys(localErrors).length" class="el-error" role="alert">
      Revisa los campos indicados.
    </p>
    <div class="el-actions">
      <button type="submit" value="draft" :disabled="busy || (!confirmedTest && (!selectedAircraft || !confirmedLive)) || (confirmedTest && (!testGeneratorAvailable || !selectedTestSourceAircraft))">
        {{ confirmedTest ? (leg ? 'Guardar cambios TEST' : 'Guardar borrador TEST') : leg ? 'Guardar cambios' : 'Guardar borrador' }}
      </button>
      <button class="el-primary" type="submit" value="publish" :disabled="busy || (!confirmedTest && (!selectedAircraft || !confirmedLive)) || (confirmedTest && (!testGeneratorAvailable || !selectedTestSourceAircraft || !selectedTestReferenceEligible))">
        {{ confirmedTest ? 'Guardar y publicar TEST' : 'Guardar y publicar' }}
      </button>
      <RouterLink
        :to="
          leg
            ? { name: 'operator-empty-legs', params: { id: leg.id, mode: '' } }
            : '/operador/empty-legs'
        "
      >
        {{ leg ? 'Volver sin guardar' : 'Cancelar registro' }}
      </RouterLink>
    </div>
  </form>
</template>
