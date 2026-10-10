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
  PublicServiceCard,
} from '../components/public'

const heroImage =
  'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1800&q=82'
const introImage =
  'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1400&q=82'
const reserveImage =
  'https://images.unsplash.com/photo-1521727857535-28d2047314ac?auto=format&fit=crop&w=1400&q=82'

const membershipOptions = [
  {
    eyebrow: 'Acceso inicial',
    title: 'Reserva libre',
    description:
      'Para clientes que desean cotizar y solicitar vuelos privados sin una membresía obligatoria de entrada.',
    benefits: ['Cotización guiada', 'Solicitud de vuelo privado', 'Seguimiento comercial'],
    cta: 'Reservar renta',
    link: '/renta-aeronaves',
  },
  {
    eyebrow: 'Sky Access',
    title: 'Membresía opcional',
    description:
      'Una capa de beneficios para clientes frecuentes o empresas que requieren una experiencia más acompañada.',
    benefits: ['Prioridad informativa', 'Concierge', 'Preferencias de cuenta'],
    cta: 'Comenzar solicitud',
    link: '/membresias/comenzar',
  },
  {
    eyebrow: 'Corporativo',
    title: 'Solución empresarial',
    description:
      'Orientada a empresas que buscan centralizar usuarios, viajes y necesidades comerciales de aviación privada.',
    benefits: ['Usuarios empresariales', 'Atención comercial', 'Coordinación de necesidades'],
    cta: 'Solicitar asesoría',
    link: '/membresias/contacto',
  },
]

const benefits = [
  'Reserva libre desde el inicio.',
  'Membresía que agrega valor cuando el volumen lo justifica.',
  'Seguimiento comercial y experiencia digital desde plataforma.',
  'Orientación para clientes privados, empresas y operadores.',
]

const steps = [
  'Explore las opciones disponibles.',
  'Solicite información personalizada.',
  'Continúe con el proceso correspondiente.',
]
</script>

<template>
  <div class="memberships-page">
    <PublicLayout>
      <PremiumHero
        eyebrow="Membresías Sky Group"
        title="Una experiencia de aviación diseñada para usted."
        description="Descubra las opciones de membresía y los servicios de aviación privada que pueden adaptarse a sus necesidades de viaje."
        :image="heroImage"
        image-alt="Aeronave ejecutiva al atardecer"
      >
        <template #actions>
          <PremiumButton href="#modalidades" variant="premium">Explorar membresías</PremiumButton>
          <PremiumButton to="/membresias/contacto" variant="secondary">Solicitar asesoría</PremiumButton>
        </template>
      </PremiumHero>

      <PublicSection>
        <PublicContainer>
          <PublicImageSection :image="introImage" image-alt="Interior ejecutivo de aeronave privada">
            <p class="public-eyebrow">Sky Access</p>
            <h2>La libertad de volar con una experiencia personalizada.</h2>
            <p>
              Las membresías existen como una mejora opcional para clientes que ya identifican valor
              en una experiencia más acompañada. La reserva libre se mantiene como punto de entrada,
              mientras Sky Access y las soluciones empresariales permiten avanzar con mayor
              estructura comercial.
            </p>
            <PremiumButton to="/membresias/comenzar" variant="tertiary">
              Ver cómo comenzar
            </PremiumButton>
          </PublicImageSection>
        </PublicContainer>
      </PublicSection>

      <PublicSection id="modalidades" class="plans-section">
        <PublicContainer>
          <PublicSectionTitle
            eyebrow="Modalidades"
            title="Opciones para diferentes formas de volar."
            description="Presentamos las modalidades públicas existentes sin alterar precios, procesos internos ni condiciones comerciales."
          />

          <div class="plans-grid">
            <article v-for="option in membershipOptions" :key="option.title" class="plan-block">
              <span>{{ option.eyebrow }}</span>
              <h3>{{ option.title }}</h3>
              <p>{{ option.description }}</p>
              <ul>
                <li v-for="benefit in option.benefits" :key="benefit">{{ benefit }}</li>
              </ul>
              <PremiumButton :to="option.link" variant="primary">{{ option.cta }}</PremiumButton>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection>
        <PublicContainer>
          <div class="benefits-panel">
            <div class="benefits-copy">
              <p class="public-eyebrow">Beneficios</p>
              <h2>Beneficios que acompañan cada experiencia.</h2>
              <p>
                La propuesta combina reserva abierta, seguimiento comercial y una membresía que
                puede sumar valor cuando el cliente o la empresa ya tiene una necesidad recurrente.
              </p>
            </div>
            <div class="benefits-list">
              <article v-for="benefit in benefits" :key="benefit">
                <span></span>
                <strong>{{ benefit }}</strong>
              </article>
            </div>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="reserve-section">
        <PublicContainer>
          <PublicImageSection :image="reserveImage" image-alt="Aeronave ejecutiva en plataforma" reverse>
            <p class="public-eyebrow">Sky Group Reserve</p>
            <h2>Planifique con anticipación. Viaje con confianza.</h2>
            <p>
              Sky Group Reserve presenta una forma pública de planificar solicitudes anticipadas,
              organizar detalles del itinerario y comenzar el proceso de atención personalizada sin
              modificar el flujo funcional de reservación.
            </p>
            <PremiumButton to="/renta-aeronaves" variant="premium">Planificar vuelo</PremiumButton>
          </PublicImageSection>
        </PublicContainer>
      </PublicSection>

      <PublicSection>
        <PublicContainer>
          <div class="steps-panel">
            <PublicSectionTitle
              eyebrow="Cómo funciona"
              title="Un proceso claro para avanzar con la opción adecuada."
            />
            <div class="steps-grid">
              <article v-for="(step, index) in steps" :key="step">
                <span>0{{ index + 1 }}</span>
                <p>{{ step }}</p>
              </article>
            </div>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="final-section">
        <PublicContainer>
          <PublicCTA>
            <template #copy>
              <p class="public-eyebrow">Membresías Sky Group</p>
              <h2>Descubra una nueva manera de experimentar la aviación privada.</h2>
              <p>
                Explore la modalidad que mejor se alinea con sus necesidades y solicite orientación
                personalizada para continuar.
              </p>
            </template>
            <template #actions>
              <PremiumButton to="/membresias/comenzar" variant="premium">Comenzar</PremiumButton>
              <PremiumButton to="/membresias/contacto" variant="secondary">Solicitar asesoría</PremiumButton>
            </template>
          </PublicCTA>
        </PublicContainer>
      </PublicSection>
    </PublicLayout>

    <SiteFooter />
  </div>
</template>

<style scoped>
.memberships-page {
  min-height: 100vh;
  background: var(--public-navy, #07090d);
  color: var(--public-cream, #f6f1e8);
}

.public-image-section h2,
.benefits-copy h2,
.steps-panel :deep(.public-title),
.final-section h2 {
  margin: 0;
  font-family: var(--public-font-heading);
  font-size: clamp(2rem, 4vw, 3.35rem);
  line-height: 1;
}

.public-image-section h2 {
  color: var(--public-white);
}

.public-image-section p:not(.public-eyebrow),
.benefits-copy p,
.final-section p:not(.public-eyebrow) {
  color: var(--public-muted-dark);
  line-height: 1.75;
}

.public-image-section p:not(.public-eyebrow) {
  color: rgba(246, 241, 232, 0.78);
}

.plans-section,
.reserve-section {
  background: linear-gradient(180deg, rgba(13, 18, 27, 0.68), rgba(5, 7, 11, 0.44));
}

.plans-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
  margin-top: clamp(1.8rem, 4vw, 3rem);
}

.plan-block {
  display: grid;
  gap: 1rem;
  align-content: start;
  border: 1px solid rgba(242, 216, 141, 0.14);
  border-radius: var(--public-radius);
  padding: clamp(1.25rem, 2.5vw, 2rem);
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.065), rgba(255, 255, 255, 0.025)),
    rgba(13, 18, 27, 0.78);
  box-shadow: var(--public-shadow);
}

.plan-block span,
.steps-grid span {
  color: var(--public-gold);
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.plan-block h3 {
  margin: 0;
  color: var(--public-white);
  font-family: var(--public-font-heading);
  font-size: 1.65rem;
  line-height: 1.1;
}

.plan-block p,
.plan-block li {
  color: rgba(246, 241, 232, 0.72);
  line-height: 1.65;
}

.plan-block ul {
  display: grid;
  gap: 0.65rem;
  margin: 0;
  padding-left: 1.1rem;
}

.benefits-panel {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  padding: clamp(1.4rem, 4vw, 3rem);
  background: var(--public-white);
  box-shadow: var(--public-shadow);
}

.benefits-copy h2 {
  color: var(--public-ink);
}

.benefits-list {
  display: grid;
  gap: 0.8rem;
}

.benefits-list article {
  display: flex;
  gap: 0.85rem;
  align-items: center;
  border: 1px solid rgba(20, 24, 32, 0.08);
  border-radius: 12px;
  padding: 1rem;
  background: rgba(246, 241, 232, 0.58);
}

.benefits-list span {
  width: 0.65rem;
  height: 0.65rem;
  border-radius: 999px;
  background: var(--public-gold-deep);
  flex: 0 0 auto;
}

.benefits-list strong,
.steps-grid p {
  color: var(--public-ink);
}

.steps-panel {
  display: grid;
  gap: clamp(1.5rem, 3vw, 2.5rem);
}

.steps-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.steps-grid article {
  display: grid;
  gap: 0.8rem;
  border: 1px solid rgba(242, 216, 141, 0.14);
  border-radius: var(--public-radius);
  padding: 1.25rem;
  background: var(--public-white);
}

.steps-grid p {
  margin: 0;
  font-weight: 800;
  line-height: 1.5;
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

@media (max-width: 920px) {
  .plans-grid,
  .benefits-panel,
  .steps-grid {
    grid-template-columns: 1fr;
  }
}
</style>
