<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import { toUtc } from './emptyLegFields'

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Array, required: true },
  date: { type: String, default: '' },
  label: { type: String, required: true },
  loading: Boolean,
  unavailable: Boolean,
  automatic: Boolean,
})
const emit = defineEmits(['update:modelValue'])
const root = ref(null)
const search = ref(null)
const isOpen = ref(false)
const query = ref('')
const activeIndex = ref(0)
const listId = useId()
const locale = document.documentElement.lang || navigator.language || 'es-MX'

function referenceDate() {
  if (props.date && /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(props.date)) {
    try {
      return new Date(toUtc(props.date, props.modelValue))
    } catch {
      const guess = new Date(`${props.date.slice(0, 16)}:00Z`)
      if (Number.isFinite(guess.getTime())) return guess
    }
  }
  return new Date()
}

function offsetLabel(zone) {
  try {
    return (
      new Intl.DateTimeFormat(locale, {
        timeZone: zone,
        timeZoneName: 'shortOffset',
      })
        .formatToParts(referenceDate())
        .find((part) => part.type === 'timeZoneName')?.value || ''
    )
  } catch {
    return ''
  }
}

const selectedOption = computed(() => props.options.find(({ value }) => value === props.modelValue))
const filteredOptions = computed(() => {
  const needle = query.value.trim().toLocaleLowerCase(locale)
  if (!needle) return props.options
  return props.options.filter((option) =>
    `${option.value} ${option.label} ${option.searchText}`
      .toLocaleLowerCase(locale)
      .includes(needle),
  )
})
const selectedLabel = computed(() => selectedOption.value?.label || '')

function open() {
  if (props.unavailable) return
  isOpen.value = true
  query.value = ''
  activeIndex.value = Math.max(
    0,
    filteredOptions.value.findIndex(({ value }) => value === props.modelValue),
  )
  nextTick(() => search.value?.focus())
}

function close() {
  isOpen.value = false
  query.value = ''
}

function choose(option) {
  emit('update:modelValue', option.value)
  close()
}

function moveActive(amount) {
  if (!filteredOptions.value.length) return
  activeIndex.value =
    (activeIndex.value + amount + filteredOptions.value.length) % filteredOptions.value.length
}

function onTriggerKeydown(event) {
  if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    open()
  }
}

function onSearchKeydown(event) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    moveActive(1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    moveActive(-1)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const option = filteredOptions.value[activeIndex.value]
    if (option) choose(option)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    close()
  } else if (event.key === 'Tab') {
    close()
  }
}

function onOutsideClick(event) {
  if (!root.value?.contains(event.target)) close()
}

watch(query, () => {
  activeIndex.value = 0
})
onMounted(() => document.addEventListener('pointerdown', onOutsideClick))
onBeforeUnmount(() => document.removeEventListener('pointerdown', onOutsideClick))
</script>

<template>
  <div ref="root" class="el-timezone-combobox" :class="{ 'is-open': isOpen }">
    <button
      type="button"
      class="el-timezone-trigger"
      role="combobox"
      :aria-label="label"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? listId : undefined"
      :disabled="loading || unavailable"
      @click="isOpen ? close() : open()"
      @keydown="onTriggerKeydown"
    >
      <span class="el-timezone-selected">
        <span class="el-timezone-label">{{ selectedLabel || 'Selecciona la zona horaria' }}</span>
        <small v-if="selectedOption">{{ offsetLabel(selectedOption.value) }}</small>
      </span>
      <span v-if="loading" class="el-timezone-state" aria-live="polite">Cargando…</span>
      <span v-else-if="automatic" class="el-timezone-state">Detectada automáticamente</span>
      <span v-else class="el-timezone-chevron" aria-hidden="true">▾</span>
    </button>

    <div v-if="isOpen" class="el-timezone-popover">
      <input
        ref="search"
        v-model="query"
        type="search"
        autocomplete="off"
        placeholder="Buscar ciudad o zona horaria"
        :aria-label="'Buscar ' + label.toLocaleLowerCase(locale)"
        aria-autocomplete="list"
        :aria-controls="listId"
        :aria-activedescendant="
          filteredOptions[activeIndex] ? `${listId}-option-${activeIndex}` : undefined
        "
        @keydown="onSearchKeydown"
      />
      <ul :id="listId" role="listbox" :aria-label="label">
        <li v-for="(option, index) in filteredOptions" :key="option.value" role="presentation">
          <button
            type="button"
            role="option"
            :id="`${listId}-option-${index}`"
            :aria-selected="option.value === modelValue"
            :class="{ 'is-active': index === activeIndex }"
            @mouseenter="activeIndex = index"
            @click="choose(option)"
          >
            <span>{{ option.label }}</span>
            <small>{{
              [option.country, offsetLabel(option.value)].filter(Boolean).join(' · ')
            }}</small>
          </button>
        </li>
        <li v-if="!filteredOptions.length" class="el-timezone-empty" role="presentation">
          No encontramos zonas con esa búsqueda.
        </li>
      </ul>
    </div>
  </div>
</template>
