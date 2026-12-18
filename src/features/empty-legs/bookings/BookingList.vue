<script setup>
import { computed } from 'vue'
import { amount, flightDate, providerLabel } from '../../admin/empty-legs/adminEmptyLegDisplay'
import BookingStatus from './BookingStatus.vue'
import FinancialStatus from './FinancialStatus.vue'
import { effectiveStatus, itinerary, recordDate, statuses } from './bookingDisplay'

const props = defineProps({
  page: { type: Object, required: true },
  admin: Boolean,
  now: { type: Number, required: true },
  routeFor: { type: Function, required: true },
})
const pageCounts = computed(() => {
  const counts = {}
  for (const booking of props.page.data) {
    const status = effectiveStatus(booking, props.now)
    counts[status] = (counts[status] || 0) + 1
  }
  return counts
})
</script>

<template>
  <section class="ael-panel">
    <p v-if="admin || page.data.length">
      <strong>{{ page.total }}</strong>
      {{ admin ? 'reservaciones para esta consulta' : 'reservaciones de este vuelo' }}
    </p>
    <p v-if="!page.data.length" role="status">No hay reservaciones en esta página.</p>
    <template v-else>
      <ul class="booking-counts" aria-label="Estados de esta página">
        <li><strong>Esta página</strong></li>
        <li v-for="[status, count] in Object.entries(pageCounts)" :key="status">
          {{ statuses[status] || 'Estado no disponible' }} · {{ count }}
        </li>
      </ul>
      <div
        class="ael-scroll"
        role="region"
        aria-label="Listado de reservaciones Empty Legs"
        tabindex="0"
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Reservación</th>
              <th v-if="admin" scope="col">Vuelo y proveedor</th>
              <th scope="col">Estado y lugares</th>
              <th scope="col">Registro y expiración</th>
              <th scope="col">Importes pactados</th>
              <th scope="col">Estado e importes financieros</th>
              <th scope="col">Detalle</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in page.data" :key="row.id">
              <td>
                <strong>#{{ row.id }}</strong
                ><small v-if="row.folio">{{ row.folio }}</small>
              </td>
              <td v-if="admin">
                <strong>{{ itinerary(row.empty_leg) }}</strong>
                <small
                  >{{ providerLabel(row.empty_leg?.provider_id) }} · Publicación #{{
                    row.publication_id ?? '—'
                  }}</small
                >
                <small
                  >{{ row.empty_leg?.aircraft?.model || '—' }} ·
                  {{
                    flightDate(row.empty_leg?.departure_at, row.empty_leg?.origin_airport?.timezone)
                  }}</small
                >
              </td>
              <td>
                <BookingStatus :booking="row" :now="now" /><small
                  >{{ row.quantity ?? '—' }} lugares</small
                >
              </td>
              <td>
                <small>Registro {{ recordDate(row.held_at) }}</small
                ><small>Expira {{ recordDate(row.expires_at) }}</small>
              </td>
              <td>
                <strong>{{ amount(row.total_minor, row.currency) }}</strong>
                <small>Por lugar {{ amount(row.unit_price_minor, row.currency) }}</small>
                <small
                  >Anticipo requerido {{ amount(row.deposit_minor, row.currency)
                  }}<template v-if="Number.isInteger(row.deposit_percent)">
                    ({{ row.deposit_percent }}%)</template
                  ></small
                >
                <small>Saldo {{ amount(row.balance_minor, row.currency) }}</small>
              </td>
              <td>
                <FinancialStatus :status="row.financial?.status" />
                <small
                  >Cobrado
                  {{
                    Number.isSafeInteger(row.financial?.paid_minor)
                      ? amount(row.financial.paid_minor, row.currency)
                      : 'No disponible'
                  }}</small
                >
                <small
                  >Devuelto
                  {{
                    Number.isSafeInteger(row.financial?.refunded_minor)
                      ? amount(row.financial.refunded_minor, row.currency)
                      : 'No disponible'
                  }}</small
                >
                <small
                  >Saldo efectivo
                  {{
                    Number.isSafeInteger(row.financial?.outstanding_minor)
                      ? amount(row.financial.outstanding_minor, row.currency)
                      : 'No disponible'
                  }}</small
                >
              </td>
              <td>
                <RouterLink
                  :to="routeFor(page.current_page, row.id)"
                  :aria-label="'Detalle de reservación ' + row.id"
                  >Ver detalle</RouterLink
                >
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
    <nav
      v-if="page.current_page > 1 || page.last_page > 1"
      class="ael-pagination"
      aria-label="Páginas de reservaciones"
    >
      <RouterLink v-if="page.current_page > 1" :to="routeFor(page.current_page - 1)"
        >Anterior</RouterLink
      >
      <span>Página {{ page.current_page }} de {{ page.last_page }}</span>
      <RouterLink v-if="page.current_page < page.last_page" :to="routeFor(page.current_page + 1)"
        >Siguiente</RouterLink
      >
    </nav>
  </section>
</template>
