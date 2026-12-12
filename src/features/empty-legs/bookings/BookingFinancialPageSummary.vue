<script setup>
import { computed } from 'vue'
import { amount } from '../../admin/empty-legs/adminEmptyLegDisplay'

const props = defineProps({ page: { type: Object, required: true } })
const fields = [
  ['total_minor', 'Total contratado'],
  ['paid_minor', 'Cobrado al cliente'],
  ['refunded_minor', 'Devuelto'],
  ['net_paid_minor', 'Neto recibido'],
  ['outstanding_minor', 'Saldo efectivo'],
]

const summary = computed(() => {
  const groups = new Map()
  for (const booking of props.page.data || []) {
    const currency = booking.currency
    if (!['MXN', 'USD'].includes(currency)) continue
    if (!groups.has(currency))
      groups.set(currency, {
        currency,
        count: 0,
        missing: 0,
        totals: Object.fromEntries(fields.map(([key]) => [key, 0n])),
        complete: Object.fromEntries(fields.map(([key]) => [key, true])),
      })
    const group = groups.get(currency)
    group.count++
    for (const [key] of fields) {
      const value = key === 'total_minor' ? booking.total_minor : booking.financial?.[key]
      if (!Number.isSafeInteger(value) || value < 0) {
        group.complete[key] = false
        group.missing++
      } else {
        group.totals[key] += BigInt(value)
      }
    }
  }
  return [...groups.values()]
})

const shown = (group, key) =>
  group.complete[key]
    ? amount(group.totals[key], group.currency)
    : 'Datos incompletos en esta página'
</script>

<template>
  <section
    class="ael-panel finance-page-summary"
    aria-label="Resumen financiero de la página actual"
  >
    <h2>Resumen financiero de esta página</h2>
    <p>Importes limitados a las reservaciones visibles. No son totales globales.</p>
    <p v-if="!summary.length" role="status">
      No hay importes disponibles para resumir en esta página.
    </p>
    <div v-for="group in summary" :key="group.currency" class="finance-currency">
      <h3>{{ group.currency }} · {{ group.count }} reservaciones</h3>
      <dl class="finance-totals">
        <div v-for="[key, label] in fields" :key="key">
          <dt>{{ label }}</dt>
          <dd>{{ shown(group, key) }}</dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.finance-page-summary h2,
.finance-page-summary h3 {
  margin: 0 0 0.6rem;
}
.finance-page-summary > p {
  color: #586477;
}
.finance-currency + .finance-currency {
  border-top: 1px solid #d9dee7;
  margin-top: 1rem;
  padding-top: 1rem;
}
.finance-totals {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 0.75rem;
}
.finance-totals dt {
  color: #586477;
  font-size: 0.85rem;
}
.finance-totals dd {
  margin: 0.2rem 0 0;
  font-weight: 700;
}
</style>
