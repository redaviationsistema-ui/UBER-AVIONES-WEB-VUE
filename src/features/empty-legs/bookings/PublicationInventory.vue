<script setup>
import { computed } from 'vue'
import { instant } from './bookingDisplay'

const props = defineProps({
  publication: { type: Object, default: () => ({}) },
  compact: Boolean,
  now: { type: Number, default: () => Date.now() },
})
const fields = [
  ['offered_seats', 'Ofrecidos'],
  ['held_seats', 'Apartados vigentes'],
  ['confirmed_seats', 'Confirmados'],
  ['available_seats', 'Disponibles'],
]
const missing = computed(() =>
  fields.slice(1).some(([key]) => !Number.isInteger(props.publication[key])),
)
const archived = computed(() =>
  Boolean(props.publication.archived_at) ||
  [props.publication.status, props.publication.display_status].includes('archived'),
)
const closed = computed(() => props.compact && (
  archived.value ||
  [props.publication.status, props.publication.display_status].includes('cancelled')
))
const availability = computed(() => {
  const {
    status,
    can_book: canBook,
    available_seats: available,
    booking_deadline_at: deadline,
  } = props.publication
  if (props.compact && archived.value) return 'Reservaciones cerradas · Publicación archivada'
  if (closed.value) return 'Reservaciones cerradas · Publicación cancelada'
  if (status === 'paused') return 'Publicación pausada'
  if (status === 'cancelled') return 'Publicación cancelada'
  if (status === 'draft') return 'Publicación en borrador'
  if (instant(deadline) <= props.now) return 'Plazo de reservación vencido'
  if (available === 0) return 'Agotado'
  if (canBook === false) return 'Apartados no disponibles'
  return ''
})
</script>

<template>
  <div class="booking-inventory" :class="{ 'booking-inventory-compact': compact }">
    <h2>Inventario de lugares</h2>
    <dl>
      <div
        v-for="[key, label] in fields"
        :key="key"
        :data-seats="closed && key === 'available_seats' ? 'closed' : key"
      >
        <dt>{{ closed && key === 'available_seats' ? 'Fuera de venta' : label }}</dt>
        <dd>{{ Number.isInteger(publication[key]) ? publication[key] : '—' }}</dd>
      </div>
    </dl>
    <p v-if="availability">{{ availability }}</p>
    <p v-if="missing">No pudimos consultar la disponibilidad completa de este vuelo.</p>
  </div>
</template>

<style scoped>
.booking-inventory dl {
  display: flex;
  flex-wrap: wrap;
  column-gap: 1.5rem;
  row-gap: 0.5rem;
  margin: 0.5rem 0;
}
.booking-inventory dt {
  font-size: 0.85em;
}
.booking-inventory dd {
  margin: 0;
  font-weight: 700;
}
.booking-inventory p {
  margin: 0.5rem 0 0;
}

.booking-inventory-compact dl {
  gap: .35rem;
  margin: 0;
}
.booking-inventory-compact dl > div {
  display: flex;
  align-items: center;
  gap: .4rem;
  border: 1px solid transparent;
  border-radius: .45rem;
  background: #f3f6fa;
  padding: .26rem .5rem;
}
.booking-inventory-compact [data-seats="available_seats"] { background: #e5f4eb; color: #175134; }
.booking-inventory-compact [data-seats="held_seats"] { background: #f8efdc; color: #654b1e; }
.booking-inventory-compact [data-seats="confirmed_seats"] { background: #e5eef9; color: #163c67; }
.booking-inventory-compact [data-seats="closed"] { background: #eceef1; color: #414d5d; }
.booking-inventory-compact p { font-size: .85rem; margin: .35rem 0 0; }
</style>
