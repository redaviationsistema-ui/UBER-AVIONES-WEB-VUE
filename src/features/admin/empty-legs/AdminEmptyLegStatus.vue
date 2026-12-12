<script setup>
import { computed } from 'vue'
import { statusLabels } from '../../operator/empty-legs/emptyLegFields'
import { deadlineExpired } from './adminEmptyLegDisplay'

const props = defineProps({
  leg: { type: Object, required: true },
  now: { type: Number, required: true },
})
const status = computed(() => props.leg.publication?.status)
</script>

<template>
  <div class="ael-state">
    <span class="ael-tag" :data-state="status">{{
      statusLabels[status] || 'Sin estado disponible'
    }}</span>
    <span v-if="deadlineExpired(leg, now)" class="ael-tag ael-overdue">Plazo vencido</span>
  </div>
</template>
