<template src="./plantillas/PortalOperadorAeronavesWizardOverlay.html"></template>

<script>
import { defineComponent } from 'vue'
import AircraftBaseAirportPicker from './AircraftBaseAirportPicker.vue'
import { useInjectedOperatorPortalContext } from './useInjectedOperatorPortalContext'

export default defineComponent({
  name: 'PortalOperadorAeronavesWizardOverlay',
  components: { AircraftBaseAirportPicker },
  setup() {
    return useInjectedOperatorPortalContext()
  },
})
</script>
