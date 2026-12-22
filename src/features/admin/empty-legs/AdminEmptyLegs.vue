<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AdminEmptyLegDetail from './AdminEmptyLegDetail.vue'
import AdminEmptyLegList from './AdminEmptyLegList.vue'
import { adminEmptyLegApi, adminEmptyLegError } from './adminEmptyLegApi'
import './adminEmptyLegs.css'

const route = useRoute()
const id = computed(() => String(route.params.id || ''))
const page = computed(() =>
  /^[1-9]\d{0,7}$/.test(route.query.page || '') ? Number(route.query.page) : 1,
)
const target = computed(() => (id.value ? `leg:${id.value}` : `page:${page.value}`))
const listRoute = computed(() => ({
  name: 'admin-empty-legs',
  params: { id: '' },
  query: page.value > 1 ? { page: page.value } : {},
}))
const retry = ref(0)
const loading = ref(true)
const error = ref('')
const invalidId = ref(false)
const data = ref(null)
const now = ref(Date.now())
let timer

onMounted(() => {
  timer = setInterval(() => {
    now.value = Date.now()
  }, 30_000)
})
onUnmounted(() => clearInterval(timer))

watch(
  [target, retry],
  async (_, __, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    error.value = ''
    data.value = null
    now.value = Date.now()
    invalidId.value = Boolean(
      id.value && (!/^[1-9]\d*$/.test(id.value) || !Number.isSafeInteger(Number(id.value))),
    )
    if (invalidId.value) {
      loading.value = false
      error.value = 'El identificador de Empty Leg no es válido.'
      return
    }

    loading.value = true
    try {
      const result = id.value
        ? await adminEmptyLegApi.detail(id.value, controller.signal)
        : await adminEmptyLegApi.list(page.value, controller.signal)
      if (!controller.signal.aborted) {
        if (!result || (!id.value && !Array.isArray(result.data)))
          throw new Error('Invalid response')
        data.value = result
      }
    } catch (requestError) {
      if (!controller.signal.aborted) error.value = adminEmptyLegError(requestError)
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)
</script>

<template>
  <section class="ael" :aria-busy="loading">
    <header class="ael-header">
      <nav aria-label="Empty Legs" style="display: flex; flex-wrap: wrap; gap: 1rem">
        <RouterLink to="/admin/empty-legs/operacion">Centro operativo</RouterLink>
        <RouterLink v-if="id" :to="listRoute">← Publicaciones</RouterLink>
        <RouterLink :to="{ name: 'admin-empty-leg-bookings' }">Reservaciones</RouterLink>
        <RouterLink :to="{ name: 'admin-empty-leg-finances' }">Finanzas</RouterLink>
        <RouterLink to="/admin/empty-legs/contratos">Contratos</RouterLink>
      </nav>
      <h1>
        {{
          id
            ? invalidId
              ? 'Detalle de Empty Leg'
              : `Empty Leg #${id}`
            : 'Administración de Empty Legs'
        }}
      </h1>
    </header>
    <p v-if="loading" class="ael-panel" role="status">Cargando publicaciones…</p>
    <div v-else-if="error" class="ael-panel">
      <p class="ael-error" role="alert">{{ error }}</p>
      <button v-if="!invalidId" type="button" class="ael-button" @click="retry++">
        Volver a intentar
      </button>
    </div>
    <AdminEmptyLegDetail v-else-if="id && data" :leg="data" :now="now" />
    <AdminEmptyLegList v-else-if="data" :key="target" :records="data" :now="now" />
  </section>
</template>
