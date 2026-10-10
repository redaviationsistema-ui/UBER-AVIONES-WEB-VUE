<script setup>
import SiteFooter from '../components/SiteFooter.vue'
import {
  PremiumButton,
  PremiumHero,
  PublicContainer,
  PublicLayout,
  PublicSection,
  PublicSectionTitle,
} from '../components/public'

const heroImage =
  'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1800&q=82'

const options = [
  {
    eyebrow: 'Opción 1',
    title: 'Reserva libre para comenzar de inmediato',
    description:
      'Ideal para clientes ocasionales o primeras reservas que desean cotizar y solicitar un vuelo sin membresía obligatoria.',
    items: [
      'Cotiza, elige aeronave y solicita tu vuelo sin membresía obligatoria.',
      'Seguimiento comercial, historial y experiencia digital desde plataforma.',
      'Perfecto para probar el producto antes de comprometerte.',
    ],
    cta: 'Cotizar renta',
    link: '/renta-aeronaves',
  },
  {
    eyebrow: 'Opción 2',
    title: 'Una experiencia premium para clientes frecuentes y empresas',
    description:
      'Para cuentas que necesitan prioridad comercial, usuarios, rutas, preferencias o una relación más acompañada.',
    items: [
      'Gestión de múltiples usuarios, rutas, preferencias y aprobaciones.',
      'Concierge y control operativo reforzado cuando la operación lo justifique.',
      'Ideal para movilidad aérea corporativa y clientes premium recurrentes.',
    ],
    cta: 'Comunícate con ventas',
    link: '/membresias/contacto',
  },
]

const resources = [
  {
    title: 'Guía Sky Access',
    description: 'Conoce cuándo conviene subir de nivel y qué beneficios se activan después de reservar.',
    link: '/membresias',
    cta: 'Ver beneficios',
  },
  {
    title: 'Prioriza viajes ejecutivos',
    description: 'Organiza vuelos para directivos, equipos comerciales o clientes importantes.',
    link: '/renta-aeronaves',
    cta: 'Cotizar renta',
  },
  {
    title: 'Movilidad aérea premium',
    description: 'Crea una experiencia más eficiente con soporte, concierge y cobertura avanzada.',
    link: '/plataforma',
    cta: 'Conoce la plataforma',
  },
]
</script>

<template>
  <div class="start-page">
    <PublicLayout>
      <PremiumHero
        eyebrow="Comenzar membresía"
        title="Elija la forma adecuada de avanzar con Sky Group."
        description="Puede reservar desde ahora sin suscripción, o solicitar una capa premium cuando su volumen, sus necesidades o su operación lo justifiquen."
        :image="heroImage"
        image-alt="Cabina ejecutiva de aeronave privada"
      >
        <template #actions>
          <PremiumButton to="/renta-aeronaves" variant="premium">Cotizar renta</PremiumButton>
          <PremiumButton to="/membresias/contacto" variant="secondary">Comunícate con ventas</PremiumButton>
        </template>
      </PremiumHero>

      <PublicSection>
        <PublicContainer>
          <div class="options-grid">
            <article v-for="option in options" :key="option.title" class="option-card">
              <span>{{ option.eyebrow }}</span>
              <h2>{{ option.title }}</h2>
              <p>{{ option.description }}</p>
              <ul>
                <li v-for="item in option.items" :key="item">{{ item }}</li>
              </ul>
              <PremiumButton :to="option.link" variant="primary">{{ option.cta }}</PremiumButton>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="resources-section">
        <PublicContainer>
          <PublicSectionTitle
            eyebrow="Recursos"
            title="¿Necesita más tiempo para comenzar?"
            description="Consulte estos recursos para entender cómo Sky Group combina reserva libre, membresía opcional y operación aérea premium."
          />

          <div class="resources-grid">
            <article v-for="resource in resources" :key="resource.title" class="resource-card">
              <h3>{{ resource.title }}</h3>
              <p>{{ resource.description }}</p>
              <PremiumButton :to="resource.link" variant="tertiary">{{ resource.cta }}</PremiumButton>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>
    </PublicLayout>

    <SiteFooter />
  </div>
</template>

<style scoped>
.start-page {
  min-height: 100vh;
  background: var(--public-navy, #07090d);
  color: var(--public-cream, #f6f1e8);
}

.options-grid,
.resources-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.option-card,
.resource-card {
  display: grid;
  gap: 1rem;
  align-content: start;
  border: 1px solid rgba(242, 216, 141, 0.14);
  border-radius: var(--public-radius);
  padding: clamp(1.25rem, 3vw, 2rem);
  box-shadow: var(--public-shadow);
}

.option-card {
  background: var(--public-white);
}

.option-card span {
  color: var(--public-gold-deep);
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.option-card h2,
.resource-card h3 {
  margin: 0;
  font-family: var(--public-font-heading);
  line-height: 1.08;
}

.option-card h2 {
  color: var(--public-ink);
  font-size: clamp(1.8rem, 3vw, 2.8rem);
}

.option-card p,
.option-card li {
  color: var(--public-muted-dark);
  line-height: 1.7;
}

.option-card ul {
  display: grid;
  gap: 0.65rem;
  margin: 0;
  padding-left: 1.2rem;
}

.resources-section {
  background: linear-gradient(180deg, rgba(13, 18, 27, 0.68), rgba(5, 7, 11, 0.44));
}

.resources-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: clamp(1.8rem, 4vw, 3rem);
}

.resource-card {
  background:
    linear-gradient(180deg, rgba(255, 255, 255, 0.065), rgba(255, 255, 255, 0.025)),
    rgba(13, 18, 27, 0.78);
}

.resource-card h3 {
  color: var(--public-white);
  font-size: 1.35rem;
}

.resource-card p {
  color: rgba(246, 241, 232, 0.72);
  line-height: 1.7;
}

@media (max-width: 920px) {
  .options-grid,
  .resources-grid {
    grid-template-columns: 1fr;
  }
}
</style>
