<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { emptyLegApi } from './emptyLegApi'
import AirportPicker from '../portal/secciones/AircraftBaseAirportPicker.vue'
import {
  airportLabel,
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
  busy: Boolean,
  errors: { type: Object, required: true },
})
const emit = defineEmits(['save'])
const publication = props.leg?.publication
const origin = ref(props.leg?.origin_airport ?? null)
const destination = ref(props.leg?.destination_airport ?? null)
const zoneFor = (airport) => validZone(airport?.timezone) || validZone(props.zones.get(airport?.id))
const originZone = ref(zoneFor(origin.value))
const destinationZone = ref(zoneFor(destination.value))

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
const errorFor = (field) => localErrors.value[field] || props.errors[field]?.[0]
const timeFields = [
  { field: 'departure_at', label: 'Salida', zone: originZone },
  { field: 'arrival_at', label: 'Llegada', zone: destinationZone },
  { field: 'booking_deadline_at', label: 'Cierre de reservación', zone: originZone },
]

function selectAirport(side, airport) {
  const selection = side === 'origin' ? origin : destination
  const zone = side === 'origin' ? originZone : destinationZone
  selection.value = airport
  zone.value = zoneFor(airport)
  fillExistingTime(side)
}

function fillExistingTime(side) {
  if (side === 'origin') {
    form.departure_at ||= toWallTime(props.leg?.departure_at, originZone.value)
    form.booking_deadline_at ||= toWallTime(publication?.booking_deadline_at, originZone.value)
  } else {
    form.arrival_at ||= toWallTime(props.leg?.arrival_at, destinationZone.value)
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
  for (const { field, zone } of timeFields) {
    try {
      timestamps[field] = toUtc(form[field], zone.value.trim())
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
      <div class="el-grid">
        <AirportPicker
          label="Aeropuerto de origen"
          :model-value="origin"
          :error="errorFor('origin_airport_id')"
          @update:model-value="selectAirport('origin', $event)"
        />
        <AirportPicker
          label="Aeropuerto de destino"
          :model-value="destination"
          :error="errorFor('destination_airport_id')"
          @update:model-value="selectAirport('destination', $event)"
        />
        <label v-if="origin">
          Zona de origen y cierre
          <input
            v-model.trim="originZone"
            name="origin_zone"
            placeholder="America/Mexico_City"
            :readonly="Boolean(zoneFor(origin))"
            @change="fillExistingTime('origin')"
          />
          <small v-if="!zoneFor(origin)"
            >El catálogo no trae zona válida. Indica la zona IANA.</small
          >
        </label>
        <label v-if="destination">
          Zona de destino
          <input
            v-model.trim="destinationZone"
            name="destination_zone"
            placeholder="America/Cancun"
            :readonly="Boolean(zoneFor(destination))"
            @change="fillExistingTime('destination')"
          />
          <small v-if="!zoneFor(destination)"
            >El catálogo no trae zona válida. Indica la zona IANA.</small
          >
        </label>
      </div>
      <div class="el-grid">
        <label v-for="{ field, label, zone } in timeFields" :key="field">
          {{ label }} {{ zone.value ? ' · ' + zone.value : '' }}
          <input
            v-model="form[field]"
            type="datetime-local"
            step="1"
            :name="field"
            :aria-invalid="Boolean(errorFor(field))"
          />
          <small v-if="errorFor(field)" class="el-error">{{ errorFor(field) }}</small>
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

    <details class="el-summary el-form-preview">
      <summary>Vista previa de la publicación</summary>
      <p>{{ airportLabel(origin) || 'Origen' }} → {{ airportLabel(destination) || 'Destino' }}</p>
      <p>
        {{ selectedAircraft?.model || 'Aeronave pendiente' }} ·
        {{ form.offered_seats || '—' }} asientos
      </p>
      <p v-if="form.departure_at || form.arrival_at">
        {{ form.departure_at.replace('T', ' ') || '—' }} →
        {{ form.arrival_at.replace('T', ' ') || '—' }}
      </p>
      <p v-if="minorPrice !== null">Precio por asiento {{ money(minorPrice, form.currency) }}</p>
      <p v-if="deposit !== null">Anticipo por asiento {{ money(deposit, form.currency) }}</p>
      <p v-if="potential !== null && potential > 0n">
        Importe potencial estimado {{ money(potential, form.currency) }}
      </p>
    </details>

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
