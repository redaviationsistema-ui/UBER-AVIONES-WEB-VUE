<script setup>
import { computed } from 'vue'
import PublicationInventory from '../../empty-legs/bookings/PublicationInventory.vue'
import AdminEmptyLegStatus from './AdminEmptyLegStatus.vue'
import {
  airportName,
  amount,
  commercialEstimates,
  duration,
  flightDate,
  providerLabel,
} from './adminEmptyLegDisplay'

const appBase = String(import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')

const props = defineProps({
  leg: { type: Object, required: true },
  now: { type: Number, required: true },
})
const publication = computed(() => props.leg.publication || {})
const originZone = computed(() => props.leg.origin_airport?.timezone)
const estimates = computed(() => commercialEstimates(publication.value))
</script>

<template>
  <section class="ael-detail">
    <div class="ael-panel ael-route ael-hero-route">
      <div>
        <h2>{{ airportName(leg.origin_airport) }} → {{ airportName(leg.destination_airport) }}</h2>
        <p>
          {{ providerLabel(leg.provider_id) }} ·
          {{ leg.aircraft?.model || 'Aeronave no disponible' }}
        </p>
      </div>
      <AdminEmptyLegStatus :leg="leg" :now="now" />
    </div>
    <section class="ael-panel">
      <PublicationInventory :publication="publication" :now="now" />
    </section>
    <section class="ael-panel ael-operation-card">
      <div><h2>Seguimiento operativo</h2><p>Revisa notificaciones y registra la finalización autorizada desde Operaciones.</p></div>
      <a class="ael-button ael-primary" :href="`${appBase}admin/empty-legs/operacion?empty_leg_id=${encodeURIComponent(leg.id)}`">Abrir Operaciones</a>
    </section>
    <div class="ael-grid">
      <section class="ael-panel">
        <h2>Proveedor y aeronave</h2>
        <dl class="ael-facts">
          <div>
            <dt>Proveedor</dt>
            <dd>{{ providerLabel(leg.provider_id) }}</dd>
          </div>
          <div v-if="leg.aircraft?.id != null">
            <dt>ID de aeronave</dt>
            <dd>{{ leg.aircraft.id }}</dd>
          </div>
          <div>
            <dt>Modelo</dt>
            <dd>{{ leg.aircraft?.model || '—' }}</dd>
          </div>
          <div v-if="leg.aircraft?.category">
            <dt>Categoría</dt>
            <dd>{{ leg.aircraft.category }}</dd>
          </div>
          <div>
            <dt>Capacidad</dt>
            <dd>{{ leg.aircraft?.capacity ?? '—' }}</dd>
          </div>
        </dl>
      </section>
      <section class="ael-panel">
        <h2>Itinerario</h2>
        <dl class="ael-facts">
          <div>
            <dt>Salida</dt>
            <dd>{{ flightDate(leg.departure_at, originZone) }}</dd>
          </div>
          <div>
            <dt>Llegada</dt>
            <dd>{{ flightDate(leg.arrival_at, leg.destination_airport?.timezone) }}</dd>
          </div>
          <div>
            <dt>Duración estimada</dt>
            <dd>{{ duration(leg) }}</dd>
          </div>
        </dl>
      </section>
      <section class="ael-panel">
        <h2>Oferta comercial</h2>
        <dl class="ael-facts">
          <div>
            <dt>Precio por asiento</dt>
            <dd>{{ amount(publication.price_per_seat_minor, publication.currency) }}</dd>
          </div>
          <div>
            <dt>Anticipo</dt>
            <dd>
              {{ publication.deposit_percent == null ? '—' : publication.deposit_percent + '%' }}
            </dd>
          </div>
          <div>
            <dt>Anticipo estimado por asiento</dt>
            <dd>{{ estimates.deposit }}</dd>
          </div>
          <div>
            <dt>Importe potencial estimado</dt>
            <dd>{{ estimates.potential }}</dd>
          </div>
        </dl>
      </section>
      <section class="ael-panel">
        <h2>Publicación</h2>
        <dl class="ael-facts">
          <div>
            <dt>Fecha límite de reservación</dt>
            <dd>{{ flightDate(publication.booking_deadline_at, originZone) }}</dd>
          </div>
          <div>
            <dt>Fecha de publicación</dt>
            <dd>{{ flightDate(publication.published_at, originZone) }}</dd>
          </div>
          <div v-if="publication.cancelled_at">
            <dt>Fecha de cancelación</dt>
            <dd>{{ flightDate(publication.cancelled_at, originZone) }}</dd>
          </div>
          <div v-if="publication.cancellation_reason">
            <dt>Motivo de cancelación</dt>
            <dd>{{ publication.cancellation_reason }}</dd>
          </div>
        </dl>
      </section>
    </div>
  </section>
</template>
