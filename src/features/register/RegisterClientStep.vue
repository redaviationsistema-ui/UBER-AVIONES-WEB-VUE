<script setup>
const props = defineProps({
  form: { type: Object, required: true },
  errors: { type: Object, default: () => ({}) },
})

const emit = defineEmits(['update-field'])

function handleUppercaseInput(event, field) {
  emit('update-field', field, String(event?.target?.value || '').toUpperCase())
}

function updateField(field, value) {
  emit('update-field', field, value)
}

function fieldError(field) {
  return props.errors?.[field] || ''
}
</script>

<template>
  <div class="step-fields">
    <template v-if="form.role === 'provider'">
      <section class="register-block register-block--company">
        <div class="block-head">
          <span class="block-index">01</span>
          <div>
            <p class="eyebrow">Información de la empresa</p>
            <p class="block-copy">Datos comerciales y de contacto para la operación.</p>
          </div>
        </div>

        <label data-field="companyName" :class="{ 'has-error': fieldError('companyName') }">
          Nombre comercial
          <input
            :value="form.companyName"
            type="text"
            placeholder="Nombre comercial de la empresa"
            autocomplete="organization"
            @input="updateField('companyName', $event.target.value)"
          />
          <small v-if="fieldError('companyName')" class="field-error">{{ fieldError('companyName') }}</small>
          <small>Usa el nombre comercial con el que opera la empresa.</small>
        </label>

        <label data-field="legalName" :class="{ 'has-error': fieldError('legalName') }">
          Razón social
          <input
            :value="form.legalName"
            type="text"
            placeholder="Razon social"
            autocomplete="organization"
            @input="updateField('legalName', $event.target.value)"
          />
          <small v-if="fieldError('legalName')" class="field-error">{{ fieldError('legalName') }}</small>
        </label>

        <div class="form-grid">
          <label data-field="companyPhone" :class="{ 'has-error': fieldError('companyPhone') }">
            Teléfono
            <input
              :value="form.companyPhone"
              type="tel"
              placeholder="+52 55 0000 0000"
              autocomplete="tel"
              @input="updateField('companyPhone', $event.target.value)"
            />
            <small v-if="fieldError('companyPhone')" class="field-error">{{ fieldError('companyPhone') }}</small>
          </label>

          <label data-field="companyEmail" :class="{ 'has-error': fieldError('companyEmail') }">
            Correo electrónico
            <input
              :value="form.companyEmail"
              type="email"
              placeholder="operaciones@empresa.com"
              autocomplete="email"
              @input="updateField('companyEmail', $event.target.value)"
            />
            <small v-if="fieldError('companyEmail')" class="field-error">{{ fieldError('companyEmail') }}</small>
          </label>
        </div>
      </section>

      <section class="register-block register-block--representative">
        <div class="block-head">
          <span class="block-index">02</span>
          <div>
            <p class="eyebrow">Representante legal</p>
            <p class="block-copy">Persona autorizada para completar el alta.</p>
          </div>
        </div>

        <label data-field="name" :class="{ 'has-error': fieldError('name') }">
          Nombre completo
          <input
            :value="form.name"
            type="text"
            placeholder="Nombre completo"
            autocomplete="name"
            @input="handleUppercaseInput($event, 'name')"
          />
          <small v-if="fieldError('name')" class="field-error">{{ fieldError('name') }}</small>
        </label>

        <div class="form-grid">
          <label data-field="phone" :class="{ 'has-error': fieldError('phone') }">
            Teléfono
            <input
              :value="form.phone"
              type="tel"
              placeholder="+52 55 0000 0000"
              autocomplete="tel"
              @input="updateField('phone', $event.target.value)"
            />
            <small v-if="fieldError('phone')" class="field-error">{{ fieldError('phone') }}</small>
          </label>

          <label data-field="birthDate" :class="{ 'has-error': fieldError('birthDate') }">
            Fecha de nacimiento
            <input :value="form.birthDate" type="date" @input="updateField('birthDate', $event.target.value)" />
            <small v-if="fieldError('birthDate')" class="field-error">{{ fieldError('birthDate') }}</small>
          </label>
        </div>

        <label>
          Nombre comercial alterno
          <input
            :value="form.commercialName"
            type="text"
            placeholder="Opcional"
            autocomplete="organization"
            @input="updateField('commercialName', $event.target.value)"
          />
        </label>
      </section>
    </template>

    <template v-else>
      <section class="register-block">
        <div class="block-head">
          <span class="block-index">01</span>
          <div>
            <p class="eyebrow">Datos del usuario</p>
            <p class="block-copy">Información base para crear el acceso.</p>
          </div>
        </div>

        <label>
          Nombre completo
          <input
            :value="form.name"
            type="text"
            placeholder="Nombre completo"
            autocomplete="name"
            @input="handleUppercaseInput($event, 'name')"
          />
        </label>

        <div class="form-grid">
          <label>
            Teléfono
            <input
              :value="form.phone"
              type="tel"
              placeholder="+52 55 0000 0000"
              autocomplete="tel"
              @input="updateField('phone', $event.target.value)"
            />
          </label>

          <label v-if="form.role !== 'sobrecargo'">
            Fecha de nacimiento
            <input :value="form.birthDate" type="date" @input="updateField('birthDate', $event.target.value)" />
          </label>
        </div>
      </section>
    </template>
  </div>
</template>
