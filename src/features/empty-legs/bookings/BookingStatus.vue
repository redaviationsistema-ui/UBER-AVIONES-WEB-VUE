<script setup>
import { computed } from 'vue'
import { effectiveStatus, statuses } from './bookingDisplay'

const props = defineProps({
  booking: { type: Object, required: true },
  now: { type: Number, required: true },
})
const status = computed(() => effectiveStatus(props.booking, props.now))
</script>

<template>
  <span class="ael-tag" :data-state="status">{{ statuses[status] || 'Estado no disponible' }}</span>
</template>
