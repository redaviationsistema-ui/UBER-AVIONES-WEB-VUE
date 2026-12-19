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
const selectedAircraft = computed(() =>
  props.fleet.find((aircraft) => aircraft.id === form.aircraft_id),
)
const aircraftStatus = ref(null)
watch(
  selectedAircraft,
  async (aircraft, _, onCleanup) => {
    let current = true
    onCleanup(() => {
      current = false
    })
    aircraftStatus.value = null
    if (!aircraft) return
    const status = await emptyLegApi.aircraftStatus(aircraft.id).catch(() => null)
    if (current) aircraftStatus.value = status
  },
  { immediate: true },
)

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
  if (!selectedAircraft.value) errors.aircraft_id = 'Selecciona una aeronave de tu flota.'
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
    (selectedAircraft.value && form.offered_seats > selectedAircraft.value.capacity)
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
      aircraft_id: selectedAircraft.value.id,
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
      <label>
        Aeronave de tu flota
        <select
          v-model="form.aircraft_id"
          name="aircraft_id"
          :aria-invalid="Boolean(errorFor('aircraft_id'))"
        >
          <option disabled value="">Selecciona una aeronave</option>
          <option v-for="aircraft in fleet" :key="aircraft.id" :value="aircraft.id">
            {{ aircraft.model }} · {{ aircraft.registration || 'Matrícula pendiente' }} ·
            {{ aircraft.capacity }} plazas
          </option>
        </select>
        <small v-if="errorFor('aircraft_id')" class="el-error">{{ errorFor('aircraft_id') }}</small>
      </label>
      <p v-if="selectedAircraft" class="el-muted">
        {{ aircraftStatus?.operationalStatus }}
        {{ aircraftStatus?.approved === false ? 'Aprobación de aeronave pendiente.' : '' }}
        La disponibilidad se comprueba al publicar.
      </p>
      <p v-if="!fleet.length" class="el-muted">Registra una aeronave en tu flota para continuar.</p>
    </fieldset>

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
    </section>

    <p v-if="Object.keys(localErrors).length" class="el-error" role="alert">
      Revisa los campos indicados.
    </p>
    <div class="el-actions">
      <button type="submit" value="draft" :disabled="busy || !fleet.length">
        {{ leg ? 'Guardar cambios' : 'Guardar borrador' }}
      </button>
      <button class="el-primary" type="submit" value="publish" :disabled="busy || !fleet.length">
        Guardar y publicar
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
