<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  leg: { type: Object, required: true },
  busy: Boolean,
  showDetail: Boolean,
  listPage: { type: Number, default: 1 },
})
const emit = defineEmits(['action'])
const labels = { publish: 'Publicar', pause: 'Pausar', cancel: 'Cancelar', delete: 'Eliminar borrador', archive: 'Archivar', restore: 'Restaurar' }
const backendActions = (leg) => Array.isArray(leg.publication.allowed_actions) ? leg.publication.allowed_actions : []
</script>

<template>
  <div class="el-actions">
    <RouterLink
      v-if="showDetail"
      :to="{
        name: 'operator-empty-legs',
        params: { id: leg.id, mode: '' },
        query: listPage > 1 ? { page: listPage } : {},
      }"
      >Ver detalle</RouterLink
    >
    <template v-for="action in backendActions(leg).filter((item) => ['edit', 'publish', 'pause', 'cancel'].includes(item))" :key="action">
      <RouterLink
        v-if="action === 'edit'"
        :to="{ name: 'operator-empty-legs', params: { id: leg.id, mode: 'editar' } }"
        >Editar</RouterLink
      >
      <button v-else type="button" :disabled="busy" @click="emit('action', leg, action)">
        {{
          action === 'publish' && leg.publication.status === 'paused' ? 'Reanudar' : labels[action]
        }}
      </button>
    </template>
    <button
      v-for="action in backendActions(leg).filter((item) => ['delete', 'archive', 'restore'].includes(item))"
      :key="action"
      type="button"
      :class="{ 'el-danger': action === 'delete' }"
      :disabled="busy"
      @click="emit('action', leg, action)"
    >{{ labels[action] }}</button>
  </div>
</template>
