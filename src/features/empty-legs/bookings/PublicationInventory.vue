<script setup>
import { computed } from 'vue'
import { instant } from './bookingDisplay'

const props = defineProps({
  publication: { type: Object, default: () => ({}) },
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
const availability = computed(() => {
  const {
    status,
    can_book: canBook,
    available_seats: available,
    booking_deadline_at: deadline,
  } = props.publication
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
  <div class="booking-inventory">
    <h2>Inventario de lugares</h2>
    <dl>
      <div v-for="[key, label] in fields" :key="key">
        <dt>{{ label }}</dt>
        <dd>{{ Number.isInteger(publication[key]) ? publication[key] : '—' }}</dd>
      </div>
    </dl>
    <p v-if="availability">{{ availability }}</p>
    <p v-if="missing">Laravel no informa el inventario completo para este portal.</p>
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
</style>
