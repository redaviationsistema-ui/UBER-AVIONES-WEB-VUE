<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  leg: { type: Object, required: true },
  busy: Boolean,
  showDetail: Boolean,
  compact: Boolean,
  listPage: { type: Number, default: 1 },
})
const emit = defineEmits(['action'])
const labels = { publish: 'Publicar', pause: 'Pausar', cancel: 'Cancelar', delete: 'Eliminar borrador', archive: 'Archivar', restore: 'Restaurar', force_delete: 'Eliminar definitivamente' }
const backendActions = (leg) => Array.isArray(leg.publication.allowed_actions) ? leg.publication.allowed_actions : []
const permanentDeleteReason = (leg) => leg.publication.blocked_actions?.force_delete || 'No pudimos confirmar que este vuelo cumpla los requisitos de eliminación.'
function closeMenu(event) {
  if (event.type === 'click' && !event.target.closest('a, button')) return
  const menu = event.currentTarget.closest('details')
  if (!menu?.open) return
  menu.open = false
  menu.querySelector('summary').focus()
}
</script>

<template>
  <div class="el-actions">
    <slot name="primary" />
    <button
      v-if="compact && backendActions(leg).includes('restore')"
      type="button"
      :disabled="busy"
      @click="emit('action', leg, 'restore')"
    >Restaurar</button>
    <RouterLink
      v-if="showDetail"
      :to="{
        name: 'operator-empty-legs',
        params: { id: leg.id, mode: '' },
        query: listPage > 1 ? { page: listPage } : {},
      }"
      >Ver detalle</RouterLink
    >
    <component
      :is="compact ? 'details' : 'div'"
      :class="compact ? 'el-more-actions' : 'el-actions'"
      @keydown.esc="compact && closeMenu($event)"
    >
      <summary v-if="compact" aria-label="Más acciones">⋯</summary>
      <div class="el-actions" @click="compact && closeMenu($event)">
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
          v-for="action in backendActions(leg).filter((item) => ['delete', 'archive', 'restore', 'force_delete'].includes(item) && (!compact || item !== 'restore'))"
          :key="action"
          type="button"
          :class="{ 'el-danger': action === 'delete', 'el-danger-outline': action === 'force_delete' }"
          :disabled="busy"
          @click="emit('action', leg, action)"
        >
          <svg v-if="action === 'force_delete'" aria-hidden="true" viewBox="0 0 24 24" focusable="false"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" /></svg>
          {{ labels[action] }}
        </button>
        <slot name="additional" />
        <small
          v-if="compact && leg.publication.archived_at && !backendActions(leg).includes('force_delete')"
          class="el-delete-note"
          role="note"
        >{{ permanentDeleteReason(leg) }}</small>
      </div>
    </component>
    <div v-if="!compact && leg.publication.archived_at && !backendActions(leg).includes('force_delete')" class="el-blocked-action">
      <button type="button" class="el-danger-outline" disabled :title="permanentDeleteReason(leg)">
        <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" /></svg>
        Eliminar definitivamente
      </button>
      <small role="note">{{ permanentDeleteReason(leg) }}</small>
    </div>
  </div>
</template>
