<script setup>
import { reactive, ref } from 'vue'
import BrandLogo from '../components/BrandLogo.vue'
import SiteFooter from '../components/SiteFooter.vue'
import { PremiumButton, PublicContainer, PublicLayout, PublicSection } from '../components/public'

const submitted = ref(false)
const form = reactive({
  nombre: '',
  apellido: '',
  correo: '',
  telefono: '',
  empresa: '',
  pais: 'País',
  cliente: 'Tipo de cliente',
  frecuencia: 'Frecuencia de vuelos',
  interes: 'Interés principal',
  mensaje: '',
})

function submitContactForm() {
  submitted.value = true
}
</script>

<template>
  <div class="contact-page">
    <PublicLayout>
      <header class="contact-header">
        <RouterLink to="/" class="brand" aria-label="Sky Group">
          <BrandLogo variant="light" :width="150" />
        </RouterLink>
        <RouterLink to="/login" class="login-pill">Inicia sesión en el panel</RouterLink>
      </header>

      <PublicSection>
        <PublicContainer>
          <section class="contact-layout">
            <div class="contact-copy">
              <p class="public-eyebrow">Asesoría personalizada</p>
              <h1>Hablemos de su próxima experiencia de vuelo.</h1>
              <p>
                Solicite orientación acerca de las membresías y servicios disponibles. Nuestro
                equipo revisará la información para dar seguimiento comercial a su necesidad.
              </p>

              <div class="benefits-list">
                <article>
                  <span></span>
                  <p>Centralice vuelos privados, membresías y necesidades comerciales.</p>
                </article>
                <article>
                  <span></span>
                  <p>Comparta información sobre empresa, frecuencia e interés principal.</p>
                </article>
                <article>
                  <span></span>
                  <p>Reciba seguimiento para explorar alternativas adecuadas.</p>
                </article>
              </div>
            </div>

            <form class="contact-card" aria-describedby="contact-description" @submit.prevent="submitContactForm">
              <h2>Solicitar información</h2>
              <p id="contact-description">
                Complete los campos y envíe su solicitud para seguimiento comercial.
              </p>

              <div class="two-cols">
                <label>
                  <span>Nombre</span>
                  <input v-model="form.nombre" autocomplete="given-name" />
                </label>
                <label>
                  <span>Apellido</span>
                  <input v-model="form.apellido" autocomplete="family-name" />
                </label>
              </div>

              <label>
                <span>Correo electrónico de trabajo</span>
                <input v-model="form.correo" type="email" autocomplete="email" />
              </label>

              <label>
                <span>Número de teléfono</span>
                <input v-model="form.telefono" type="tel" autocomplete="tel" />
              </label>

              <div class="two-cols">
                <label>
                  <span>Nombre de la empresa</span>
                  <input v-model="form.empresa" autocomplete="organization" />
                </label>

                <label>
                  <span>País</span>
                  <select v-model="form.pais">
                    <option>País</option>
                    <option>México</option>
                    <option>Estados Unidos</option>
                  </select>
                </label>
              </div>

              <label>
                <span>Tipo de cliente</span>
                <select v-model="form.cliente">
                  <option>Tipo de cliente</option>
                  <option>Empresa</option>
                  <option>Cliente privado</option>
                  <option>Operador aéreo</option>
                </select>
              </label>

              <label>
                <span>Frecuencia de vuelos</span>
                <select v-model="form.frecuencia">
                  <option>Frecuencia de vuelos</option>
                  <option>Ocasional</option>
                  <option>Mensual</option>
                  <option>Semanal</option>
                </select>
              </label>

              <label>
                <span>Interés principal</span>
                <select v-model="form.interes">
                  <option>Interés principal</option>
                  <option>Membresía corporativa</option>
                  <option>Vuelos privados</option>
                  <option>Renta de aeronaves</option>
                </select>
              </label>

              <label>
                <span>¿Cómo podemos ayudarle?</span>
                <textarea v-model="form.mensaje"></textarea>
              </label>

              <PremiumButton type="submit" variant="premium">Enviar solicitud</PremiumButton>
              <p v-if="submitted" class="success-message" role="status">
                Tu solicitud ya quedó registrada para seguimiento comercial.
              </p>
            </form>
          </section>
        </PublicContainer>
      </PublicSection>
    </PublicLayout>

    <SiteFooter />
  </div>
</template>

<style scoped>
.contact-page {
  min-height: 100vh;
  background: var(--public-navy, #07090d);
  color: var(--public-cream, #f6f1e8);
}

.contact-header {
  display: flex;
  min-height: 5rem;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0 clamp(1.2rem, 5vw, 4.5rem);
  border-bottom: 1px solid rgba(242, 216, 141, 0.14);
  background: rgba(8, 19, 33, 0.96);
}

.brand {
  display: inline-flex;
}

.login-pill {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(246, 241, 232, 0.16);
  border-radius: 10px;
  padding: 0 1rem;
  color: var(--public-cream);
  font-weight: 800;
  text-decoration: none;
}

.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(1.5rem, 5vw, 4rem);
  align-items: start;
}

.contact-copy {
  display: grid;
  gap: 1rem;
  padding-top: 1rem;
}

.contact-copy h1 {
  max-width: 12ch;
  margin: 0;
  color: var(--public-white);
  font-family: var(--public-font-heading);
  font-size: clamp(3rem, 6vw, 5rem);
  line-height: 0.96;
}

.contact-copy > p:not(.public-eyebrow) {
  max-width: 58ch;
  color: rgba(246, 241, 232, 0.74);
  line-height: 1.75;
}

.benefits-list {
  display: grid;
  gap: 0.85rem;
  margin-top: 1rem;
}

.benefits-list article {
  display: flex;
  gap: 0.8rem;
  align-items: flex-start;
  border: 1px solid rgba(242, 216, 141, 0.12);
  border-radius: 12px;
  padding: 0.9rem;
  background: rgba(255, 255, 255, 0.045);
}

.benefits-list span {
  width: 0.55rem;
  height: 0.55rem;
  margin-top: 0.45rem;
  border-radius: 999px;
  background: var(--public-gold);
  flex: 0 0 auto;
}

.benefits-list p {
  margin: 0;
  color: rgba(246, 241, 232, 0.76);
  line-height: 1.55;
}

.contact-card {
  display: grid;
  gap: 1rem;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  padding: clamp(1.25rem, 3vw, 2rem);
  background: var(--public-white);
  box-shadow: var(--public-shadow);
}

.contact-card h2 {
  margin: 0;
  color: var(--public-ink);
  font-family: var(--public-font-heading);
  font-size: clamp(1.8rem, 3vw, 2.5rem);
}

.contact-card p {
  margin: 0;
  color: var(--public-muted-dark);
  line-height: 1.6;
}

.two-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

label {
  display: grid;
  gap: 0.4rem;
  color: var(--public-ink);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

input,
select,
textarea {
  width: 100%;
  min-height: 3.05rem;
  border: 1px solid rgba(20, 24, 32, 0.12);
  border-radius: 10px;
  padding: 0 0.9rem;
  color: var(--public-ink);
  background: rgba(246, 241, 232, 0.64);
  font: inherit;
  font-weight: 700;
  text-transform: none;
}

textarea {
  min-height: 7rem;
  padding-top: 0.8rem;
  resize: vertical;
}

input:focus,
select:focus,
textarea:focus,
.login-pill:focus-visible {
  outline: 3px solid rgba(191, 143, 46, 0.26);
  outline-offset: 2px;
}

.success-message {
  border: 1px solid rgba(10, 143, 91, 0.24);
  border-radius: 10px;
  padding: 0.8rem 0.9rem;
  color: #0a5f43 !important;
  background: rgba(10, 143, 91, 0.1);
  font-weight: 800;
}

@media (max-width: 920px) {
  .contact-layout,
  .two-cols {
    grid-template-columns: 1fr;
  }

  .contact-copy h1 {
    max-width: 100%;
  }
}

@media (max-width: 640px) {
  .contact-header {
    align-items: flex-start;
    flex-direction: column;
    padding-block: 1rem;
  }
}
</style>
