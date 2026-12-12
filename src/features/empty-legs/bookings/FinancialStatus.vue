<script setup>
import { computed } from 'vue'

const props = defineProps({ status: { type: [String, null], default: null } })

const labels = {
  unpaid: 'Sin pago verificado',
  processing: 'Pago en procesamiento',
  partially_paid: 'Pago parcial',
  paid: 'Pagado',
  refund_pending: 'Devolución pendiente',
  partially_refunded: 'Devolución parcial',
  refunded: 'Devuelto',
  review_required: 'Requiere revisión',
}
const known = computed(
  () => typeof props.status === 'string' && Object.hasOwn(labels, props.status),
)
const label = computed(() =>
  known.value
    ? labels[props.status]
    : props.status
      ? 'Estado financiero no reconocido'
      : 'Información financiera no disponible',
)
</script>

<template>
  <span class="ael-tag financial-status" :data-state="known ? props.status : 'unknown'">
    {{ label }}
  </span>
</template>

<style scoped>
.financial-status[data-state='paid'],
.financial-status[data-state='partially_paid'] {
  background: #e5f2ec;
  color: #24583f;
}
.financial-status[data-state='processing'],
.financial-status[data-state='refund_pending'] {
  background: #fff3d9;
  color: #6d4c0d;
}
.financial-status[data-state='review_required'],
.financial-status[data-state='unknown'] {
  background: #f5e8e5;
  color: #713b31;
}
</style>
