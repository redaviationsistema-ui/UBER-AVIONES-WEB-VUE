<script setup>
import SiteFooter from '../components/SiteFooter.vue'
import {
  PremiumButton,
  PremiumHero,
  PublicContainer,
  PublicCTA,
  PublicImageSection,
  PublicLayout,
  PublicSection,
  PublicSectionTitle,
} from '../components/public'

const heroImage =
  'https://images.unsplash.com/photo-1517479149777-5f3b1511d5ad?auto=format&fit=crop&w=1800&q=82'
const introImage =
  'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1400&q=82'
const experienceImage =
  'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1400&q=82'

const serviceBlocks = [
  {
    eyebrow: 'Vuelos privados',
    title: 'Vuelos privados y charter',
    description:
      'Solicite una alternativa de vuelo privado con itinerarios personalizados, planificación del viaje y atención especializada.',
    items: ['Itinerarios personalizados', 'Planificación del viaje', 'Atención especializada'],
    cta: 'Solicitar vuelo privado',
    link: '/renta-aeronaves',
    image:
      'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1400&q=82',
  },
  {
    eyebrow: 'Programas',
    title: 'Membresías',
    description:
      'Explore programas para clientes frecuentes, empresas y perfiles que buscan beneficios informativos y una experiencia más acompañada.',
    items: ['Cuenta cliente', 'Beneficios premium', 'Seguimiento comercial'],
    cta: 'Conocer membresías',
    link: '/membresias',
    image:
      'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1400&q=82',
  },
  {
    eyebrow: 'Planeación anticipada',
    title: 'Sky Group Reserve',
    description:
      'Organice solicitudes anticipadas, detalles del itinerario y coordinación de atención personalizada para su próximo vuelo.',
    items: ['Planeación de vuelos', 'Solicitudes anticipadas', 'Organización del itinerario'],
    cta: 'Planificar vuelo',
    link: '/renta-aeronaves',
    image:
      'https://images.unsplash.com/photo-1521727857535-28d2047314ac?auto=format&fit=crop&w=1400&q=82',
  },
  {
    eyebrow: 'Empresas',
    title: 'Soluciones para empresas',
    description:
      'Alternativas aeronáuticas para vuelos ejecutivos, coordinación comercial y necesidades empresariales específicas.',
    items: ['Vuelos ejecutivos', 'Coordinación comercial', 'Alternativas aeronáuticas'],
    cta: 'Contactar a Sky Group',
    link: '/membresias/contacto',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=82',
  },
  {
    eyebrow: 'Operadores',
    title: 'Plataforma para operadores',
    description:
      'Un acceso informativo y comercial para operadores que buscan conectar disponibilidad, oportunidades y seguimiento operativo.',
    items: ['Oportunidades comerciales', 'Seguimiento operativo', 'Visibilidad de plataforma'],
    cta: 'Conocer la plataforma',
    link: '/plataforma',
    image:
      'https://images.unsplash.com/photo-1513584684374-8bab748fbf90?auto=format&fit=crop&w=1400&q=82',
  },
]

const experienceItems = ['Privacidad', 'Flexibilidad', 'Confort', 'Coordinación', 'Atención personalizada']

const requestSteps = [
  {
    number: '01',
    title: 'Comparta su solicitud',
    description: 'Indique las características de su viaje o necesidad aeronáutica.',
  },
  {
    number: '02',
    title: 'Reciba atención personalizada',
    description: 'El equipo correspondiente revisará su solicitud y las alternativas disponibles.',
  },
  {
    number: '03',
    title: 'Coordine su servicio',
    description: 'Continúe con la organización y los detalles correspondientes desde el flujo adecuado.',
  },
]
</script>

<template>
  <div class="services-page">
    <PublicLayout>
      <PremiumHero
        eyebrow="Soluciones aeronáuticas"
        title="Servicios de aviación diseñados para usted."
        description="Explore soluciones de aviación privada que combinan flexibilidad, atención personalizada y una experiencia adaptada a las necesidades de cada viaje."
        :image="heroImage"
        image-alt="Jet privado preparado para servicio ejecutivo"
      >
        <template #actions>
          <PremiumButton to="/renta-aeronaves" variant="premium">Solicitar cotización</PremiumButton>
          <PremiumButton href="#servicios-principales" variant="secondary">
            Explorar servicios
          </PremiumButton>
        </template>
      </PremiumHero>

      <PublicSection>
        <PublicContainer>
          <PublicImageSection :image="introImage" image-alt="Cabina ejecutiva premium">
            <p class="public-eyebrow">Atención integral</p>
            <h2>Una solución aeronáutica para cada necesidad.</h2>
            <p>
              En Sky Group Aviation entendemos que cada operación es diferente. Por ello,
              presentamos alternativas que responden a las necesidades de pasajeros, empresas y
              participantes del sector aeronáutico.
            </p>
            <PremiumButton to="/membresias/contacto" variant="tertiary">
              Conversar con un asesor
            </PremiumButton>
          </PublicImageSection>
        </PublicContainer>
      </PublicSection>

      <PublicSection id="servicios-principales" class="services-showcase">
        <PublicContainer>
          <PublicSectionTitle
            eyebrow="Servicios principales"
            title="Soluciones privadas, corporativas y operativas."
            description="Organizamos los servicios públicos actuales en una experiencia clara, institucional y enfocada en aviación ejecutiva."
          />

          <div class="service-list">
            <article
              v-for="(service, index) in serviceBlocks"
              :key="service.title"
              class="service-panel"
              :class="{ 'service-panel--reverse': index % 2 === 1 }"
            >
              <div class="service-panel__media">
                <img :src="service.image" :alt="service.title" />
              </div>
              <div class="service-panel__copy">
                <p class="public-eyebrow">{{ service.eyebrow }}</p>
                <h2>{{ service.title }}</h2>
                <p>{{ service.description }}</p>
                <ul>
                  <li v-for="item in service.items" :key="item">{{ item }}</li>
                </ul>
                <PremiumButton :to="service.link" variant="primary">{{ service.cta }}</PremiumButton>
              </div>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection>
        <PublicContainer>
          <div class="experience-panel">
            <div class="experience-copy">
              <p class="public-eyebrow">Experiencia Sky Group</p>
              <h2>Más que un vuelo, una experiencia personalizada.</h2>
              <p>
                Cada solicitud se acompaña con una visión de servicio orientada a privacidad,
                flexibilidad y coordinación cuidadosa.
              </p>
              <div class="experience-grid">
                <span v-for="item in experienceItems" :key="item">{{ item }}</span>
              </div>
            </div>
            <div class="experience-media">
              <img :src="experienceImage" alt="Interior de aeronave ejecutiva" />
            </div>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="process-section">
        <PublicContainer>
          <div class="section-row">
            <PublicSectionTitle
              eyebrow="Cómo solicitar un servicio"
              title="Un proceso claro para iniciar su solicitud."
              description="La plataforma permite compartir necesidades, recibir orientación y avanzar con la coordinación correspondiente."
            />
          </div>

          <div class="process-grid">
            <article v-for="step in requestSteps" :key="step.number" class="process-card">
              <span>{{ step.number }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.description }}</p>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="final-section">
        <PublicContainer>
          <PublicCTA>
            <template #copy>
              <p class="public-eyebrow">Sky Group Aviation</p>
              <h2>Su próximo proyecto aeronáutico comienza aquí.</h2>
              <p>
                Conozca nuestras soluciones y permita que un asesor le ayude a encontrar la opción
                adecuada para sus necesidades.
              </p>
            </template>
            <template #actions>
              <PremiumButton to="/renta-aeronaves" variant="premium">Solicitar cotización</PremiumButton>
              <PremiumButton to="/membresias/contacto" variant="secondary">
                Contactar a Sky Group Aviation
              </PremiumButton>
            </template>
          </PublicCTA>
        </PublicContainer>
      </PublicSection>
    </PublicLayout>

    <SiteFooter />
  </div>
</template>

<style scoped>
.services-page {
  min-height: 100vh;
  background: var(--public-navy, #07090d);
  color: var(--public-cream, #f6f1e8);
}

.public-image-section h2,
.service-panel__copy h2,
.experience-copy h2,
.process-card h3,
.final-section h2 {
  margin: 0;
  font-family: var(--public-font-heading);
  line-height: 1;
}

.public-image-section h2,
.service-panel__copy h2,
.experience-copy h2,
.final-section h2 {
  font-size: clamp(2rem, 4vw, 3.35rem);
}

.public-image-section h2 {
  color: var(--public-white);
}

.public-image-section p:not(.public-eyebrow),
.service-panel__copy p,
.experience-copy p,
.process-card p,
.final-section p:not(.public-eyebrow) {
  color: var(--public-muted-dark);
  line-height: 1.75;
}

.public-image-section p:not(.public-eyebrow) {
  color: rgba(246, 241, 232, 0.78);
}

.services-showcase,
.process-section {
  background: linear-gradient(180deg, rgba(13, 18, 27, 0.68), rgba(5, 7, 11, 0.44));
}

.service-list {
  display: grid;
  gap: clamp(1.2rem, 3vw, 2rem);
  margin-top: clamp(1.8rem, 4vw, 3rem);
}

.service-panel {
  display: grid;
  grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
  overflow: hidden;
  border: 1px solid rgba(242, 216, 141, 0.14);
  border-radius: var(--public-radius);
  background: var(--public-white);
  box-shadow: var(--public-shadow);
}

.service-panel--reverse .service-panel__media {
  order: 2;
}

.service-panel__media {
  min-height: 28rem;
}

.service-panel__media img,
.experience-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.service-panel__copy {
  display: grid;
  align-content: center;
  gap: 1rem;
  padding: clamp(1.5rem, 4vw, 3rem);
}

.service-panel__copy h2,
.experience-copy h2,
.process-card h3 {
  color: var(--public-ink);
}

.service-panel__copy ul {
  display: grid;
  gap: 0.7rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.service-panel__copy li {
  color: var(--public-ink);
  font-weight: 800;
}

.service-panel__copy li::before {
  content: '';
  display: inline-block;
  width: 0.42rem;
  height: 0.42rem;
  margin-right: 0.65rem;
  border-radius: 999px;
  background: var(--public-gold-deep);
  vertical-align: middle;
}

.experience-panel {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  overflow: hidden;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  background: var(--public-white);
  box-shadow: var(--public-shadow);
}

.experience-copy {
  display: grid;
  align-content: center;
  gap: 1rem;
  padding: clamp(1.5rem, 4vw, 3rem);
}

.experience-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.experience-grid span {
  display: inline-flex;
  min-height: 2.4rem;
  align-items: center;
  border: 1px solid rgba(191, 143, 46, 0.22);
  border-radius: 10px;
  padding: 0 0.85rem;
  color: var(--public-ink);
  background: rgba(242, 216, 141, 0.12);
  font-weight: 800;
}

.experience-media {
  min-height: 34rem;
}

.section-row {
  margin-bottom: clamp(1.5rem, 3vw, 2.3rem);
}

.process-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.process-card {
  display: grid;
  gap: 0.85rem;
  align-content: start;
  min-height: 17rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--public-radius);
  padding: clamp(1.2rem, 2vw, 1.65rem);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.065), rgba(255, 255, 255, 0.025)),
    rgba(13, 18, 27, 0.78);
}

.process-card span {
  color: var(--public-gold);
  font-family: var(--public-font-heading);
  font-size: 2rem;
  font-weight: 800;
}

.process-card h3 {
  color: var(--public-white);
  font-size: 1.35rem;
}

.process-card p {
  color: rgba(246, 241, 232, 0.72);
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
  *,
  *::before,
  *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
}

@media (max-width: 920px) {
  .service-panel,
  .experience-panel,
  .process-grid {
    grid-template-columns: 1fr;
  }

  .service-panel--reverse .service-panel__media {
    order: 0;
  }

  .service-panel__media,
  .experience-media {
    min-height: 22rem;
  }
}

@media (max-width: 640px) {
  .service-panel__media,
  .experience-media {
    min-height: 18rem;
  }
}
</style>
