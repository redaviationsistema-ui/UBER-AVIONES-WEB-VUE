<script setup>
import { computed, reactive } from 'vue'
import { statusLabels } from '../../operator/empty-legs/emptyLegFields'
import AdminEmptyLegStatus from './AdminEmptyLegStatus.vue'
import {
  airportName,
  amount,
  deadlineExpired,
  flightDate,
  flightDay,
  providerLabel,
} from './adminEmptyLegDisplay'

const props = defineProps({
  records: { type: Object, required: true },
  now: { type: Number, required: true },
})
const filters = reactive({})
const fields = [
  { key: 'provider', label: 'Proveedor', value: (leg) => leg.provider_id, text: providerLabel },
  {
    key: 'aircraft',
    label: 'Aeronave',
    value: (leg) => leg.aircraft?.id,
    text: (_, leg) => leg.aircraft.model || `#${leg.aircraft.id}`,
  },
  {
    key: 'status',
    label: 'Estado',
    value: (leg) => leg.publication?.status,
    text: (value) => statusLabels[value] || value,
  },
  {
    key: 'origin',
    label: 'Origen',
    value: (leg) => leg.origin_airport?.id,
    text: (_, leg) => airportName(leg.origin_airport),
  },
  {
    key: 'destination',
    label: 'Destino',
    value: (leg) => leg.destination_airport?.id,
    text: (_, leg) => airportName(leg.destination_airport),
  },
  {
    key: 'departure',
    label: 'Fecha de salida',
    value: (leg) => flightDay(leg.departure_at, leg.origin_airport?.timezone),
  },
  {
    key: 'deadline',
    label: 'Fecha límite',
    value: (leg) => flightDay(leg.publication?.booking_deadline_at, leg.origin_airport?.timezone),
  },
  { key: 'currency', label: 'Moneda', value: (leg) => leg.publication?.currency },
]
const rows = computed(() => props.records.data)
const controls = computed(() =>
  fields.map((field) => {
    const options = new Map()
    for (const leg of rows.value) {
      const value = field.value(leg)
      if (value == null || value === '') continue
      options.set(String(value), field.text?.(value, leg) ?? value)
    }
    return { ...field, options }
  }),
)
const visible = computed(() =>
  rows.value.filter((leg) =>
    fields.every((field) => !filters[field.key] || String(field.value(leg)) === filters[field.key]),
  ),
)
const indicators = computed(() => {
  const byStatus = new Map()
  const providers = new Set()
  let expired = 0
  for (const leg of rows.value) {
    const status = leg.publication?.status
    byStatus.set(status, (byStatus.get(status) || 0) + 1)
    if (leg.provider_id != null) providers.add(leg.provider_id)
    if (deadlineExpired(leg, props.now)) expired += 1
  }
  return [
    ...Object.entries(statusLabels).map(([status, label]) => ({
      label,
      count: byStatus.get(status) || 0,
    })),
    { label: 'Plazos vencidos', count: expired },
    { label: 'Proveedores', count: providers.size },
  ]
})

function pageLink(page, id = '') {
  return { name: 'admin-empty-legs', params: { id }, query: page > 1 ? { page } : {} }
}

function clearFilters() {
  for (const field of fields) delete filters[field.key]
}
</script>

<template>
  <div class="ael-list">
    <div class="ael-metrics">
      <section class="ael-panel">
        <h2>Total del catálogo</h2>
        <strong class="ael-total">{{ records.total }}</strong>
      </section>
      <section class="ael-panel">
        <h2>Página {{ records.current_page }}</h2>
        <dl class="ael-indicators">
          <div v-for="{ label, count } in indicators" :key="label">
            <dt>{{ label }}</dt>
            <dd>{{ count }}</dd>
          </div>
        </dl>
      </section>
    </div>

    <section class="ael-panel">
      <div v-if="rows.length" class="ael-filter-bar">
        <h2>Filtros de esta página</h2>
        <div class="ael-filters">
          <label v-for="control in controls" :key="control.key">
            {{ control.label }}
            <select v-model="filters[control.key]" :name="control.key">
              <option :value="undefined">Todos</option>
              <option v-for="[value, label] in control.options" :key="value" :value="value">
                {{ label }}
              </option>
            </select>
          </label>
        </div>
        <div class="ael-filter-footer">
          <p role="status">
            {{ visible.length }} de {{ rows.length }} publicaciones en esta página
          </p>
          <button
            v-if="Object.values(filters).some(Boolean)"
            class="ael-button"
            type="button"
            @click="clearFilters"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      <p v-if="!visible.length" role="status">
        {{
          rows.length
            ? 'Ninguna publicación de esta página coincide con los filtros.'
            : 'No hay publicaciones en esta página.'
        }}
      </p>
      <div
        v-else
        class="ael-scroll"
        tabindex="0"
        role="region"
        aria-label="Publicaciones Empty Legs"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Tramo y proveedor</th>
              <th scope="col">Aeronave</th>
              <th scope="col">Horarios</th>
              <th scope="col">Oferta</th>
              <th scope="col">Publicación</th>
              <th scope="col">Detalle</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="leg in visible" :key="leg.id">
              <td>
                <strong
                  >#{{ leg.id }} · {{ airportName(leg.origin_airport) }} →
                  {{ airportName(leg.destination_airport) }}</strong
                ><small>{{ providerLabel(leg.provider_id) }}</small>
              </td>
              <td>
                {{ leg.aircraft?.model || '—'
                }}<small v-if="leg.aircraft?.id != null">Aeronave #{{ leg.aircraft.id }}</small>
              </td>
              <td>
                {{ flightDate(leg.departure_at, leg.origin_airport?.timezone)
                }}<small>{{ flightDate(leg.arrival_at, leg.destination_airport?.timezone) }}</small>
              </td>
              <td>
                {{ amount(leg.publication?.price_per_seat_minor, leg.publication?.currency) }}
                <small>{{ leg.publication?.offered_seats ?? '—' }} ofrecidos</small>
                <small v-if="Number.isInteger(leg.publication?.available_seats)">
                  {{ leg.publication.available_seats === 0 ? 'Agotado' : leg.publication.available_seats + ' disponibles' }}
                </small>
                <small v-if="leg.publication?.deposit_percent != null"
                  >Anticipo {{ leg.publication.deposit_percent }}%</small
                >
              </td>
              <td>
                <AdminEmptyLegStatus :leg="leg" :now="now" />
                <small
                  >Cierre
                  {{
                    flightDate(leg.publication?.booking_deadline_at, leg.origin_airport?.timezone)
                  }}</small
                >
                <small v-if="leg.publication?.published_at"
                  >Publicación
                  {{
                    flightDate(leg.publication.published_at, leg.origin_airport?.timezone)
                  }}</small
                >
              </td>
              <td>
                <RouterLink
                  :to="pageLink(records.current_page, leg.id)"
                  :aria-label="`Ver detalle de Empty Leg #${leg.id}`"
                  >Ver detalle</RouterLink
                >
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <nav
        v-if="records.current_page > 1 || records.last_page > 1"
        class="ael-pagination"
        aria-label="Paginación de Empty Legs"
      >
        <RouterLink
          v-if="records.current_page > 1"
          :to="pageLink(Math.min(records.current_page - 1, records.last_page))"
          >Anterior</RouterLink
        >
        <span>Página {{ records.current_page }} de {{ records.last_page }}</span>
        <RouterLink
          v-if="records.current_page < records.last_page"
          :to="pageLink(records.current_page + 1)"
          >Siguiente</RouterLink
        >
      </nav>
    </section>
  </div>
</template>
