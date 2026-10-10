<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  PremiumButton,
  PremiumHero,
  PublicContainer,
  PublicCTA,
  PublicImageSection,
  PublicLayout,
  PublicSection,
  PublicSectionTitle,
  PublicServiceCard,
} from './public'

const router = useRouter()

const form = reactive({
  flightType: 'Vuelo charter',
  origin: 'Ciudad de México',
  destination: 'Monterrey',
  date: '2026-05-02',
  passengers: 6,
  program: 'Open Access',
})

const currentStep = ref(1)

const heroImage =
  'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1800&q=82'
const institutionalImage =
  'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1400&q=82'
const experienceImage =
  'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1400&q=82'
const enterpriseImage =
  'https://images.unsplash.com/photo-1521727857535-28d2047314ac?auto=format&fit=crop&w=1400&q=82'

const services = [
  {
    eyebrow: 'Charter privado',
    title: 'Renta de aeronaves privadas',
    description:
      'Soluciones de vuelo para itinerarios ejecutivos, familiares y viajes prioritarios con atención personalizada.',
    link: '/renta-aeronaves',
    cta: 'Solicitar cotización',
  },
  {
    eyebrow: 'Programas',
    title: 'Membresías Sky Access',
    description:
      'Beneficios informativos para clientes frecuentes que buscan una experiencia más eficiente y acompañada.',
    link: '/membresias',
    cta: 'Ver membresías',
  },
  {
    eyebrow: 'Operación',
    title: 'Plataforma de operadores',
    description:
      'Un entorno conectado para coordinar oportunidades comerciales, disponibilidad y seguimiento operativo.',
    link: '/plataforma',
    cta: 'Conocer plataforma',
  },
]

const experienceItems = [
  'Privacidad en cada etapa del itinerario.',
  'Comodidad pensada para viajes ejecutivos.',
  'Flexibilidad para planificar rutas y horarios.',
  'Acompañamiento humano durante la coordinación.',
]

const destinations = [
  {
    city: 'Ciudad de México',
    region: 'Centro corporativo',
    image:
      'https://images.unsplash.com/photo-1518659526054-190340b32735?auto=format&fit=crop&w=900&q=78',
  },
  {
    city: 'Monterrey',
    region: 'Norte industrial',
    image:
      'https://images.unsplash.com/photo-1534008897995-27a23e859048?auto=format&fit=crop&w=900&q=78',
  },
  {
    city: 'Los Cabos',
    region: 'Destino premium',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=78',
  },
]

const membershipBlocks = [
  {
    title: 'Membresías',
    description:
      'Explore programas diseñados para clientes que buscan beneficios, prioridad informativa y una experiencia más acompañada.',
    link: '/membresias',
    cta: 'Explorar membresías',
  },
  {
    title: 'Sky Group Reserve',
    description:
      'Planee con anticipación vuelos privados para agendas ejecutivas, viajes familiares o movimientos estratégicos.',
    link: '/renta-aeronaves',
    cta: 'Planificar vuelo',
  },
]

const canGoNext = computed(() => {
  if (currentStep.value === 1) return Boolean(form.origin && form.destination)
  if (currentStep.value === 2) return Boolean(form.date && form.passengers > 0)
  return true
})

function nextStep() {
  if (!canGoNext.value) return
  currentStep.value = Math.min(currentStep.value + 1, 3)
}

function previousStep() {
  currentStep.value = Math.max(currentStep.value - 1, 1)
}

function openAvailability() {
  router.push({
    name: 'renta-aeronaves',
    query: {
      origin: form.origin,
      destination: form.destination,
      date: form.date,
      passengers: String(form.passengers),
      flightType: form.flightType,
      program: form.program,
    },
  })
}
</script>

<template>
  <PublicLayout>
    <PremiumHero
      eyebrow="Aviación ejecutiva privada"
      title="La aviación privada, a su altura."
      description="Descubra una experiencia de vuelo diseñada en torno a su tiempo, privacidad y comodidad. Soluciones aeronáuticas personalizadas para cada destino."
      :image="heroImage"
      image-alt="Jet ejecutivo en plataforma aérea"
    >
      <template #actions>
        <PremiumButton to="/renta-aeronaves" variant="premium">Reservar vuelo privado</PremiumButton>
        <PremiumButton to="/servicios" variant="secondary">Explorar nuestros servicios</PremiumButton>
      </template>
    </PremiumHero>

    <PublicSection class="quote-section">
      <PublicContainer>
        <section class="executive-quote" aria-labelledby="quote-title">
          <div class="quote-intro">
            <p class="public-eyebrow">Cotizador ejecutivo</p>
            <h2 id="quote-title">Planifique su próximo vuelo privado.</h2>
            <p>
              Indíquenos los detalles de su itinerario y descubra las opciones disponibles para su
              próximo viaje.
            </p>
          </div>

          <div class="quote-card" aria-live="polite">
            <div class="quote-steps" aria-label="Pasos de cotización">
              <button
                type="button"
                class="step-chip"
                :class="{ active: currentStep === 1 }"
                :aria-current="currentStep === 1 ? 'step' : undefined"
                @click="currentStep = 1"
              >
                Ruta
              </button>
              <button
                type="button"
                class="step-chip"
                :class="{ active: currentStep === 2 }"
                :aria-current="currentStep === 2 ? 'step' : undefined"
                @click="currentStep = 2"
              >
                Detalles
              </button>
              <button
                type="button"
                class="step-chip"
                :class="{ active: currentStep === 3 }"
                :aria-current="currentStep === 3 ? 'step' : undefined"
                @click="currentStep = 3"
              >
                Programa
              </button>
            </div>

            <div class="step-progress" aria-hidden="true">
              <span :style="{ width: `${(currentStep / 3) * 100}%` }"></span>
            </div>

            <div v-if="currentStep === 1" class="quote-fields">
              <label>
                <span>Aeropuerto de origen</span>
                <input v-model="form.origin" type="text" autocomplete="off" />
              </label>
              <label>
                <span>Aeropuerto de destino</span>
                <input v-model="form.destination" type="text" autocomplete="off" />
              </label>
            </div>

            <div v-else-if="currentStep === 2" class="quote-fields">
              <label>
                <span>Fecha de salida</span>
                <input v-model="form.date" type="date" />
              </label>
              <label>
                <span>Pasajeros</span>
                <input v-model="form.passengers" type="number" min="1" />
              </label>
            </div>

            <div v-else class="quote-fields">
              <label>
                <span>Tipo de trayecto</span>
                <select v-model="form.flightType">
                  <option>Vuelo charter</option>
                  <option>Jet ejecutivo</option>
                  <option>Ruta internacional</option>
                </select>
              </label>
              <label>
                <span>Programa</span>
                <select v-model="form.program">
                  <option>Open Access</option>
                  <option>Sky Access</option>
                  <option>Corporate</option>
                </select>
              </label>
            </div>

            <div class="quote-footer">
              <p>{{ form.origin }} a {{ form.destination }} · {{ form.passengers }} pasajeros</p>
              <div class="quote-actions">
                <PremiumButton
                  v-if="currentStep > 1"
                  type="button"
                  variant="secondary"
                  @click="previousStep"
                >
                  Regresar
                </PremiumButton>
                <PremiumButton
                  v-if="currentStep < 3"
                  type="button"
                  variant="primary"
                  :disabled="!canGoNext"
                  @click="nextStep"
                >
                  Continuar
                </PremiumButton>
                <PremiumButton v-else type="button" variant="primary" @click="openAvailability">
                  Ver opciones
                </PremiumButton>
              </div>
            </div>
          </div>
        </section>
      </PublicContainer>
    </PublicSection>

    <PublicSection>
      <PublicContainer>
        <PublicImageSection :image="institutionalImage" image-alt="Interior premium de jet ejecutivo">
          <p class="public-eyebrow">Sky Group Aviation</p>
          <h2>Una nueva perspectiva de la aviación privada.</h2>
          <p>
            En Sky Group Aviation entendemos que cada viaje requiere atención, flexibilidad y
            precisión. Nuestra propuesta reúne soluciones aeronáuticas diseñadas para ofrecer una
            experiencia personalizada.
          </p>
          <PremiumButton to="/servicios" variant="tertiary">Conocer servicios</PremiumButton>
        </PublicImageSection>
      </PublicContainer>
    </PublicSection>

    <PublicSection class="services-section">
      <PublicContainer>
        <div class="section-row">
          <PublicSectionTitle
            eyebrow="Servicios aeronáuticos"
            title="Soluciones de aviación para cada necesidad."
            description="Un portafolio público enfocado en vuelos privados, programas para clientes frecuentes y coordinación con operadores."
          />
          <PremiumButton to="/servicios" variant="secondary">Explorar todos</PremiumButton>
        </div>

        <div class="service-grid">
          <PublicServiceCard
            v-for="service in services"
            :key="service.title"
            :eyebrow="service.eyebrow"
            :title="service.title"
            :description="service.description"
          >
            <PremiumButton :to="service.link" variant="tertiary">{{ service.cta }}</PremiumButton>
          </PublicServiceCard>
        </div>
      </PublicContainer>
    </PublicSection>

    <PublicSection class="experience-section">
      <PublicContainer>
        <div class="experience-panel">
          <div class="experience-media">
            <img :src="experienceImage" alt="Cabina de aeronave ejecutiva" />
          </div>
          <div class="experience-copy">
            <p class="public-eyebrow">Experiencia Sky Group</p>
            <h2>Cada detalle importa. Cada vuelo también.</h2>
            <p>
              Una experiencia de aviación privada se construye con discreción, planeación y
              atención a los detalles que hacen que cada itinerario fluya con claridad.
            </p>
            <ul>
              <li v-for="item in experienceItems" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
      </PublicContainer>
    </PublicSection>

    <PublicSection class="destinations-section">
      <PublicContainer>
        <div class="section-row">
          <PublicSectionTitle
            eyebrow="Cobertura y destinos"
            title="Su próximo destino comienza aquí."
            description="Explore ciudades y regiones destacadas de la cobertura informativa de Sky Group Aviation."
          />
          <PremiumButton to="/cobertura" variant="secondary">Ver cobertura</PremiumButton>
        </div>

        <div class="destination-grid">
          <RouterLink
            v-for="destination in destinations"
            :key="destination.city"
            to="/cobertura"
            class="destination-card"
          >
            <img :src="destination.image" :alt="destination.city" />
            <span>{{ destination.region }}</span>
            <strong>{{ destination.city }}</strong>
          </RouterLink>
        </div>
      </PublicContainer>
    </PublicSection>

    <PublicSection>
      <PublicContainer>
        <div class="membership-grid">
          <article v-for="block in membershipBlocks" :key="block.title" class="membership-block">
            <span>{{ block.title }}</span>
            <h2>Más beneficios. Una experiencia diseñada para usted.</h2>
            <p>{{ block.description }}</p>
            <PremiumButton :to="block.link" variant="premium">{{ block.cta }}</PremiumButton>
          </article>
        </div>
      </PublicContainer>
    </PublicSection>

    <PublicSection>
      <PublicContainer>
        <PublicImageSection :image="enterpriseImage" image-alt="Aeronave ejecutiva en operación" reverse>
          <p class="public-eyebrow">Empresas y operadores</p>
          <h2>Soluciones aeronáuticas que impulsan sus operaciones.</h2>
          <p>
            Conecte necesidades corporativas, coordinación aeronáutica e información para
            operadores desde una plataforma pública orientada a oportunidades reales.
          </p>
          <div class="inline-actions">
            <PremiumButton to="/membresias/contacto" variant="primary">Contacto empresarial</PremiumButton>
            <PremiumButton to="/plataforma" variant="tertiary">Información para operadores</PremiumButton>
          </div>
        </PublicImageSection>
      </PublicContainer>
    </PublicSection>

    <PublicSection class="final-section">
      <PublicContainer>
        <PublicCTA>
          <template #copy>
            <p class="public-eyebrow">Comience hoy</p>
            <h2>Su próximo vuelo merece una experiencia extraordinaria.</h2>
            <p>
              Permítanos conocer su itinerario y encontrar una solución de aviación privada
              adaptada a sus necesidades.
            </p>
          </template>
          <template #actions>
            <PremiumButton to="/renta-aeronaves" variant="premium">Reservar vuelo privado</PremiumButton>
            <PremiumButton to="/membresias/contacto" variant="secondary">
              Contactar a Sky Group Aviation
            </PremiumButton>
          </template>
        </PublicCTA>
      </PublicContainer>
    </PublicSection>
  </PublicLayout>
</template>

<style scoped>
.quote-section {
  margin-top: -4rem;
  position: relative;
  z-index: 2;
}

.executive-quote {
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: stretch;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  padding: clamp(1.2rem, 3vw, 2rem);
  background:
    linear-gradient(135deg, rgba(246, 241, 232, 0.98), rgba(245, 245, 242, 0.94)),
    var(--public-white);
  box-shadow: var(--public-shadow);
}

.quote-intro {
  display: grid;
  align-content: center;
}

.quote-intro h2,
.experience-copy h2,
.membership-block h2,
.final-section h2 {
  margin: 0;
  color: var(--public-ink);
  font-family: var(--public-font-heading);
  font-size: clamp(2rem, 4vw, 3.35rem);
  line-height: 1;
}

.quote-intro p:not(.public-eyebrow),
.experience-copy p,
.membership-block p,
.final-section p:not(.public-eyebrow) {
  color: var(--public-muted-dark);
  font-size: 1rem;
  line-height: 1.75;
}

.quote-card {
  display: grid;
  gap: 1rem;
  min-width: 0;
  border: 1px solid rgba(20, 24, 32, 0.08);
  border-radius: 14px;
  padding: clamp(1rem, 2vw, 1.35rem);
  background: #ffffff;
}

.quote-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

.step-chip {
  min-height: 2.65rem;
  border: 1px solid rgba(20, 24, 32, 0.08);
  border-radius: 10px;
  color: var(--public-muted-dark);
  background: rgba(20, 24, 32, 0.035);
  font-weight: 800;
}

.step-chip.active {
  color: #111318;
  border-color: rgba(191, 143, 46, 0.32);
  background: linear-gradient(135deg, var(--public-gold), var(--public-gold-deep));
}

.step-progress {
  overflow: hidden;
  height: 0.28rem;
  border-radius: 999px;
  background: rgba(20, 24, 32, 0.08);
}

.step-progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: linear-gradient(90deg, var(--public-blue), var(--public-gold));
  transition: width 220ms ease;
}

.quote-fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.quote-fields label {
  display: grid;
  gap: 0.45rem;
  color: var(--public-ink);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.quote-fields input,
.quote-fields select {
  width: 100%;
  min-height: 3.2rem;
  border: 1px solid rgba(20, 24, 32, 0.12);
  border-radius: 10px;
  padding: 0 0.95rem;
  color: var(--public-ink);
  background: rgba(246, 241, 232, 0.64);
  font-size: 0.98rem;
  font-weight: 700;
  text-transform: none;
}

.quote-fields input:focus,
.quote-fields select:focus,
.step-chip:focus-visible {
  outline: 3px solid rgba(191, 143, 46, 0.22);
  outline-offset: 2px;
}

.quote-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-top: 1px solid rgba(20, 24, 32, 0.08);
  padding-top: 1rem;
}

.quote-footer p {
  margin: 0;
  color: var(--public-muted-dark);
  font-weight: 700;
}

.quote-actions,
.inline-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.public-image-section h2,
.public-image-section p {
  max-width: 56ch;
}

.public-image-section h2 {
  margin: 0;
  color: var(--public-white);
  font-family: var(--public-font-heading);
  font-size: clamp(2rem, 4vw, 3.35rem);
  line-height: 1;
}

.public-image-section p:not(.public-eyebrow) {
  color: rgba(246, 241, 232, 0.78);
  font-size: 1rem;
  line-height: 1.75;
}

.services-section,
.destinations-section {
  background: linear-gradient(180deg, rgba(13, 18, 27, 0.62), rgba(5, 7, 11, 0.38));
}

.section-row {
  display: flex;
  justify-content: space-between;
  gap: 1.5rem;
  align-items: end;
  margin-bottom: clamp(1.5rem, 3vw, 2.4rem);
}

.service-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.experience-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
  overflow: hidden;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  background: var(--public-white);
  box-shadow: var(--public-shadow);
}

.experience-media {
  min-height: 34rem;
}

.experience-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.experience-copy {
  display: grid;
  align-content: center;
  gap: 1rem;
  padding: clamp(1.5rem, 4vw, 3rem);
}

.experience-copy ul {
  display: grid;
  gap: 0.8rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.experience-copy li {
  color: var(--public-ink);
  font-weight: 800;
}

.experience-copy li::before {
  content: '';
  display: inline-block;
  width: 0.45rem;
  height: 0.45rem;
  margin-right: 0.65rem;
  border-radius: 999px;
  background: var(--public-gold-deep);
  vertical-align: middle;
}

.destination-grid,
.membership-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.destination-card {
  position: relative;
  display: grid;
  align-content: end;
  overflow: hidden;
  min-height: 24rem;
  border-radius: var(--public-radius);
  padding: 1.2rem;
  color: var(--public-white);
  text-decoration: none;
  box-shadow: var(--public-shadow);
}

.destination-card::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 18%, rgba(5, 7, 11, 0.84));
  content: '';
}

.destination-card img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 320ms ease;
}

.destination-card:hover img {
  transform: scale(1.04);
}

.destination-card span,
.destination-card strong {
  position: relative;
  z-index: 1;
}

.destination-card span,
.membership-block span {
  color: var(--public-gold);
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.destination-card strong {
  margin-top: 0.25rem;
  font-family: var(--public-font-heading);
  font-size: 1.55rem;
}

.membership-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.membership-block {
  display: grid;
  gap: 1rem;
  align-content: start;
  min-height: 24rem;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  padding: clamp(1.4rem, 3vw, 2.2rem);
  background:
    radial-gradient(circle at top right, rgba(242, 216, 141, 0.12), transparent 16rem),
    linear-gradient(180deg, rgba(27, 40, 57, 0.96), rgba(7, 9, 13, 0.96));
}

.membership-block h2,
.membership-block p {
  color: var(--public-white);
}

.membership-block p {
  color: rgba(246, 241, 232, 0.74);
}

.final-section {
  padding-bottom: clamp(5rem, 9vw, 8rem);
}

.final-section :deep(.public-cta) {
  background:
    radial-gradient(circle at top right, rgba(242, 216, 141, 0.16), transparent 18rem),
    linear-gradient(135deg, var(--public-blue), var(--public-navy-deep));
}

.final-section h2,
.final-section p:not(.public-eyebrow) {
  color: var(--public-white);
}

@media (prefers-reduced-motion: reduce) {
  .destination-card img,
  .step-progress span {
    transition: none;
  }
}

@media (max-width: 980px) {
  .executive-quote,
  .experience-panel,
  .service-grid,
  .destination-grid,
  .membership-grid {
    grid-template-columns: 1fr;
  }

  .quote-section {
    margin-top: 0;
  }

  .section-row,
  .quote-footer {
    align-items: stretch;
    flex-direction: column;
  }
}

@media (max-width: 640px) {
  .quote-fields {
    grid-template-columns: 1fr;
  }

  .quote-steps {
    grid-template-columns: 1fr;
  }

  .experience-media,
  .destination-card {
    min-height: 18rem;
  }
}
</style>
