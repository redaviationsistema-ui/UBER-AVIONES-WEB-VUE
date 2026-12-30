<template src="./plantillas/PortalOperadorDisponibilidadSection.html"></template>

<script>
import { computed, defineComponent, onBeforeUnmount, onMounted, ref, unref, watch } from 'vue'
import { useInjectedOperatorPortalContext } from './useInjectedOperatorPortalContext'

export default defineComponent({
  name: 'PortalOperadorDisponibilidadSection',
  setup() {
    const portal = useInjectedOperatorPortalContext()
    const availabilityDrawerOpen = ref(false)
    const availabilityDrawerMode = ref('create')
    const availabilityDetailEntry = ref(null)
    const availabilitySearch = ref('')
    const availabilityBaseFilter = ref('all')
    const availabilityStateFilter = ref('all')
    const isAvailabilityMobile = ref(typeof window !== 'undefined' && window.innerWidth <= 900)
    const availabilityAgendaOpen = ref(!isAvailabilityMobile.value)
    const availabilityReleaseTarget = ref(null)
    const availabilityCalendarPage = ref(1)
    const availabilityCalendarPageSize = 20
    const savingAvailabilityBlock = ref(false)
    const releasingAvailabilityId = ref(null)
    const refreshingAvailability = ref(false)

    const getPortalValue = (key) => unref(portal[key])
    const aircraftRows = computed(() => getPortalValue('aircraft') || [])
    const availabilityRows = computed(() => getPortalValue('availability') || [])
    const baseFilterOptions = computed(() => [
      { value: 'all', label: 'Todas las bases' },
      ...[...new Set(aircraftRows.value.map((plane) => String(plane.base || '').trim()).filter(Boolean))]
        .sort((left, right) => left.localeCompare(right, 'es'))
        .map((value) => ({ value, label: value })),
    ])
    const calendarStatusOptions = [
      { value: 'all', label: 'Todos los estados' },
      { value: 'available', label: 'Disponible' },
      { value: 'blocked', label: 'Bloqueado' },
      { value: 'flight', label: 'Vuelo / reserva' },
      { value: 'maintenance', label: 'Mantenimiento' },
      { value: 'pending', label: 'Pendiente' },
    ]

    function getAvailabilityCellState(cell = {}) {
      if (!cell.primaryEntry) return 'available'
      const status = String(cell.primaryEntry.status || cell.title || '').trim().toLocaleLowerCase('es-MX')
      if (status === 'disponible' || status.startsWith('disponible ')) return 'available'
      if (status.includes('mantenimiento')) return 'maintenance'
      if (status.includes('reserv') || status.includes('vuelo') || status.includes('confirm')) return 'flight'
      if (status.includes('pendiente')) return 'pending'
      return 'blocked'
    }

    const filteredAvailabilityCalendarRows = computed(() => {
      const query = availabilitySearch.value.trim().toLocaleLowerCase('es-MX')
      const rows = getPortalValue('availabilityCalendarRows') || []
      return rows.filter(({ plane, cells }) => {
        const matchesSearch = !query || [plane.name, plane.model, plane.registration, plane.base]
          .some((value) => String(value || '').toLocaleLowerCase('es-MX').includes(query))
        const matchesBase = availabilityBaseFilter.value === 'all' || String(plane.base || '') === availabilityBaseFilter.value
        const matchesState = availabilityStateFilter.value === 'all' || cells.some((cell) => getAvailabilityCellState(cell) === availabilityStateFilter.value)
        return matchesSearch && matchesBase && matchesState
      })
    })
    const activeAvailabilityFilterCount = computed(() => [
      Boolean(availabilitySearch.value.trim()),
      availabilityBaseFilter.value !== 'all',
      availabilityStateFilter.value !== 'all',
    ].filter(Boolean).length)
    const availabilityCalendarPageCount = computed(() => Math.max(1, Math.ceil(filteredAvailabilityCalendarRows.value.length / availabilityCalendarPageSize)))
    const paginatedAvailabilityCalendarRows = computed(() => {
      const page = Math.min(availabilityCalendarPage.value, availabilityCalendarPageCount.value)
      const start = (page - 1) * availabilityCalendarPageSize
      return filteredAvailabilityCalendarRows.value.slice(start, start + availabilityCalendarPageSize)
    })
    const availabilityCalendarRangeStart = computed(() => filteredAvailabilityCalendarRows.value.length ? (Math.min(availabilityCalendarPage.value, availabilityCalendarPageCount.value) - 1) * availabilityCalendarPageSize + 1 : 0)
    const availabilityCalendarRangeEnd = computed(() => Math.min(Math.min(availabilityCalendarPage.value, availabilityCalendarPageCount.value) * availabilityCalendarPageSize, filteredAvailabilityCalendarRows.value.length))
    watch([availabilitySearch, availabilityBaseFilter, availabilityStateFilter], () => { availabilityCalendarPage.value = 1 })

    const availabilityKpis = computed(() => {
      const summary = getPortalValue('availabilitySummaryCards') || []
      return [
        { label: 'Aeronaves disponibles', value: getPortalValue('availabilityReadyCount') || 0, icon: '✈', tone: 'success' },
        { label: 'Bloqueos activos', value: summary[1]?.value ?? availabilityRows.value.length, icon: '▣', tone: 'warning' },
        { label: 'Vuelos y reservaciones', value: summary[2]?.value ?? 0, icon: '↗', tone: 'info' },
        { label: 'Mantenimiento', value: summary[3]?.value ?? 0, icon: '⚒', tone: 'danger' },
      ]
    })

    const availabilityInitialLoading = computed(() => Boolean(getPortalValue('loading')) && !aircraftRows.value.length)

    function clearAvailabilityFilters() {
      availabilitySearch.value = ''
      availabilityBaseFilter.value = 'all'
      availabilityStateFilter.value = 'all'
    }

    function clearAvailabilityFormFeedback() {
      Object.keys(portal.formErrors.availability || {}).forEach((key) => delete portal.formErrors.availability[key])
      portal.formSuccess.availability = ''
    }

    function openNewAvailabilityBlock() {
      clearAvailabilityFormFeedback()
      portal.availabilityForm.aircraftId = aircraftRows.value[0]?.id ?? null
      portal.availabilityForm.from = ''
      portal.availabilityForm.to = ''
      portal.availabilityForm.status = 'No disponible'
      portal.availabilityForm.reason = 'Bloqueo manual'
      availabilityDetailEntry.value = null
      availabilityDrawerMode.value = 'create'
      availabilityDrawerOpen.value = true
    }

    function openAvailabilityCell(plane, cell) {
      if (cell.primaryEntry) {
        availabilityDetailEntry.value = { ...cell.primaryEntry, plane }
        availabilityDrawerMode.value = 'detail'
        availabilityDrawerOpen.value = true
        return
      }
      clearAvailabilityFormFeedback()
      portal.selectAvailabilityCalendarCell(plane, cell)
      availabilityDetailEntry.value = null
      availabilityDrawerMode.value = 'create'
      availabilityDrawerOpen.value = true
    }

    function closeAvailabilityDrawer() {
      if (savingAvailabilityBlock.value) return
      availabilityDrawerOpen.value = false
      availabilityDetailEntry.value = null
    }

    async function saveAvailabilityBlockFromDrawer() {
      if (savingAvailabilityBlock.value) return
      const form = portal.availabilityForm
      const requestedFrom = new Date(form.from).getTime()
      const requestedTo = new Date(form.to).getTime()
      if (Number.isFinite(requestedFrom) && Number.isFinite(requestedTo)) {
        const conflict = availabilityRows.value.find((entry) => {
          const sameAircraft = Number(entry.aircraftId) === Number(form.aircraftId)
          const existingFrom = new Date(entry.from).getTime()
          const existingTo = new Date(entry.to).getTime()
          return sameAircraft && Number.isFinite(existingFrom) && Number.isFinite(existingTo) && requestedFrom < existingTo && requestedTo > existingFrom
        })
        if (conflict) {
          portal.formErrors.availability._form = `El rango coincide con ${conflict.aircraft} · ${portal.formatDateTimeDisplay(conflict.from)}.`
          portal.ui.pushToast({ tone: 'warning', title: 'Conflicto de disponibilidad', message: 'Revisa la agenda y selecciona otro rango.' })
          return
        }
      }

      savingAvailabilityBlock.value = true
      try {
        await portal.createAvailabilityBlock()
        if (portal.formSuccess.availability && !form.from && !form.to) {
          availabilityDrawerOpen.value = false
          availabilityDetailEntry.value = null
        }
      } finally {
        savingAvailabilityBlock.value = false
      }
    }

    async function refreshAvailabilityCalendar() {
      if (refreshingAvailability.value) return
      refreshingAvailability.value = true
      try {
        await portal.refreshAvailabilityStateFromBackend()
        portal.ui.pushToast({ tone: 'success', title: 'Disponibilidad actualizada', message: 'El calendario y la agenda muestran los datos más recientes.' })
      } catch (error) {
        portal.showError('No se pudo actualizar', error.message || 'La disponibilidad no pudo sincronizarse.')
      } finally {
        refreshingAvailability.value = false
      }
    }

    function requestAvailabilityRelease(entry) {
      availabilityReleaseTarget.value = entry
    }

    async function confirmAvailabilityRelease() {
      const target = availabilityReleaseTarget.value
      if (!target || releasingAvailabilityId.value != null) return
      releasingAvailabilityId.value = String(target.id ?? 'missing')
      try {
        await portal.releaseAvailability(target.id)
        const stillExists = availabilityRows.value.some((entry) => String(entry.id) === String(target.id))
        if (!stillExists) {
          portal.ui.pushToast({ tone: 'success', title: 'Bloqueo liberado', message: `${target.aircraft} vuelve a mostrarse en la agenda actualizada.` })
          availabilityReleaseTarget.value = null
          if (availabilityDetailEntry.value && String(availabilityDetailEntry.value.id) === String(target.id)) closeAvailabilityDrawer()
        }
      } finally {
        releasingAvailabilityId.value = null
      }
    }

    function handleAvailabilityEscape(event) {
      if (event.key !== 'Escape') return
      if (availabilityReleaseTarget.value) availabilityReleaseTarget.value = null
      else closeAvailabilityDrawer()
    }

    function handleAvailabilityResize() {
      isAvailabilityMobile.value = window.innerWidth <= 900
    }

    onMounted(() => {
      window.addEventListener('keydown', handleAvailabilityEscape)
      window.addEventListener('resize', handleAvailabilityResize)
    })
    onBeforeUnmount(() => {
      window.removeEventListener('keydown', handleAvailabilityEscape)
      window.removeEventListener('resize', handleAvailabilityResize)
    })

    return {
      ...portal,
      availabilityDrawerOpen,
      availabilityDrawerMode,
      availabilityDetailEntry,
      availabilitySearch,
      availabilityBaseFilter,
      availabilityStateFilter,
      availabilityAgendaOpen,
      isAvailabilityMobile,
      availabilityReleaseTarget,
      savingAvailabilityBlock,
      releasingAvailabilityId,
      refreshingAvailability,
      baseFilterOptions,
      calendarStatusOptions,
      filteredAvailabilityCalendarRows,
      paginatedAvailabilityCalendarRows,
      availabilityCalendarPage,
      availabilityCalendarPageCount,
      availabilityCalendarRangeStart,
      availabilityCalendarRangeEnd,
      activeAvailabilityFilterCount,
      availabilityKpis,
      availabilityInitialLoading,
      clearAvailabilityFilters,
      openNewAvailabilityBlock,
      openAvailabilityCell,
      closeAvailabilityDrawer,
      saveAvailabilityBlockFromDrawer,
      refreshAvailabilityCalendar,
      requestAvailabilityRelease,
      confirmAvailabilityRelease,
      getAvailabilityCellState,
    }
  },
})
</script>
