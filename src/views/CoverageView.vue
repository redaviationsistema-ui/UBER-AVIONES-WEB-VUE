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
import { featuredAirports } from '../utils/airports'

const heroImage =
  'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=1800&q=82'
const introImage =
  'https://images.unsplash.com/photo-1517479149777-5f3b1511d5ad?auto=format&fit=crop&w=1400&q=82'
const privateFlightImage =
  'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1400&q=82'

const destinationImages = {
  MEX: 'https://images.unsplash.com/photo-1518659526054-190340b32735?auto=format&fit=crop&w=900&q=78',
  TLC: 'https://images.unsplash.com/photo-1518659526054-190340b32735?auto=format&fit=crop&w=900&q=78',
  MTY: 'https://images.unsplash.com/photo-1534008897995-27a23e859048?auto=format&fit=crop&w=900&q=78',
  SJD: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=78',
  CUN: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=78',
  GDL: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?auto=format&fit=crop&w=900&q=78',
  MIA: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=78',
  TEB: 'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=900&q=78',
  LAX: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=78',
}

const highlightedAirports = featuredAirports
  .filter((airport) => ['MEX', 'TLC', 'MTY', 'SJD', 'CUN', 'GDL', 'MIA', 'TEB', 'LAX'].includes(airport.iata))
  .map((airport) => ({
    ...airport,
    image:
      destinationImages[airport.iata] ||
      'https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=900&q=78',
  }))

const regions = [
  {
    title: 'México',
    description:
      'Hubs ejecutivos y destinos estratégicos disponibles para iniciar solicitudes de aviación privada.',
    airports: featuredAirports.filter((airport) => airport.country === 'Mexico'),
  },
  {
    title: 'Estados Unidos',
    description:
      'Aeropuertos destacados en ciudades clave para viajes ejecutivos y necesidades internacionales.',
    airports: featuredAirports.filter((airport) => airport.country === 'Estados Unidos'),
  },
]

const planningSteps = [
  {
    number: '01',
    title: 'Seleccione su destino',
    description: 'Indique el origen y destino de su viaje mediante el flujo público de cotización.',
  },
  {
    number: '02',
    title: 'Comparta los detalles',
    description: 'Especifique fechas, pasajeros y preferencias disponibles en el cotizador.',
  },
  {
    number: '03',
    title: 'Continúe con la propuesta',
    description: 'Avance con el proceso real de cotización de Sky Group Aviation.',
  },
]
</script>

<template>
  <div class="coverage-page">
    <PublicLayout>
      <PremiumHero
        eyebrow="Cobertura y destinos"
        title="Destinos estratégicos a su alcance."
        description="Explore destinos y posibilidades de aviación privada con una experiencia diseñada alrededor de su itinerario."
        :image="heroImage"
        image-alt="Jet ejecutivo en aeropuerto internacional"
      >
        <template #actions>
          <PremiumButton to="/renta-aeronaves" variant="premium">Planificar mi vuelo</PremiumButton>
          <PremiumButton href="#destinos" variant="secondary">Explorar destinos</PremiumButton>
        </template>
      </PremiumHero>

      <PublicSection>
        <PublicContainer>
          <PublicImageSection :image="introImage" image-alt="Aeronave ejecutiva en plataforma">
            <p class="public-eyebrow">Planificación de itinerarios</p>
            <h2>Cada destino comienza con una planificación excepcional.</h2>
            <p>
              La aviación privada permite diseñar itinerarios en torno a las necesidades del viaje.
              Cada solicitud debe revisarse considerando disponibilidad, permisos, condiciones
              aeroportuarias y restricciones operativas aplicables.
            </p>
            <PremiumButton to="/renta-aeronaves" variant="tertiary">Iniciar cotización</PremiumButton>
          </PublicImageSection>
        </PublicContainer>
      </PublicSection>

      <PublicSection id="destinos" class="destinations-section">
        <PublicContainer>
          <div class="section-row">
            <PublicSectionTitle
              eyebrow="Destinos destacados"
              title="Hubs ejecutivos y destinos clave."
              description="Estos destinos se basan en los aeropuertos destacados disponibles en el proyecto."
            />
            <PremiumButton to="/renta-aeronaves" variant="secondary">Solicitar cotización</PremiumButton>
          </div>

          <div class="destination-grid">
            <article v-for="airport in highlightedAirports" :key="airport.code" class="destination-card">
              <img :src="airport.image" :alt="`${airport.city} - ${airport.name}`" />
              <div>
                <span>{{ airport.country }}</span>
                <h3>{{ airport.city }}</h3>
                <p>{{ airport.name }} · {{ airport.iata || airport.code }}</p>
                <PremiumButton to="/renta-aeronaves" variant="tertiary">Solicitar vuelo</PremiumButton>
              </div>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection>
        <PublicContainer>
          <PublicSectionTitle
            eyebrow="Cobertura por regiones"
            title="Regiones disponibles para iniciar una solicitud."
            description="La información regional se presenta como referencia pública de aeropuertos destacados, no como garantía de disponibilidad operativa."
          />

          <div class="region-grid">
            <article v-for="region in regions" :key="region.title" class="region-card">
              <h3>{{ region.title }}</h3>
              <p>{{ region.description }}</p>
              <ul>
                <li v-for="airport in region.airports" :key="airport.code">
                  <strong>{{ airport.city }}</strong>
                  <span>{{ airport.iata || airport.code }} · {{ airport.name }}</span>
                </li>
              </ul>
              <PremiumButton to="/membresias/contacto" variant="secondary">Solicitar asesoría</PremiumButton>
            </article>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="map-section">
        <PublicContainer>
          <div class="map-panel">
            <div class="map-copy">
              <p class="public-eyebrow">Mapa informativo</p>
              <h2>Una vista estática de aeropuertos destacados.</h2>
              <p>
                Actualmente no existe una integración de mapa dinámico en esta vista. Esta
                presentación conserva datos reales del proyecto y evita añadir APIs, claves o
                dependencias externas.
              </p>
            </div>
            <div class="map-visual" aria-label="Representación visual de cobertura destacada">
              <span
                v-for="airport in highlightedAirports.slice(0, 7)"
                :key="airport.code"
                class="map-pin"
              >
                {{ airport.iata || airport.code }}
              </span>
            </div>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection>
        <PublicContainer>
          <div class="planning-panel">
            <PublicSectionTitle
              eyebrow="Planificación de vuelos"
              title="Su itinerario, nuestra atención."
              description="Utilice el flujo público de cotización para compartir origen, destino, fechas, pasajeros y preferencias disponibles."
            />
            <div class="planning-grid">
              <article v-for="step in planningSteps" :key="step.number" class="planning-card">
                <span>{{ step.number }}</span>
                <h3>{{ step.title }}</h3>
                <p>{{ step.description }}</p>
              </article>
            </div>
            <PremiumButton to="/renta-aeronaves" variant="premium">Solicitar cotización</PremiumButton>
          </div>
        </PublicContainer>
      </PublicSection>

      <PublicSection>
        <PublicContainer>
          <PublicImageSection :image="privateFlightImage" image-alt="Cabina ejecutiva privada" reverse>
            <p class="public-eyebrow">Aviación privada y destinos</p>
            <h2>Flexibilidad para planificar con mayor privacidad y comodidad.</h2>
            <p>
              Cada itinerario puede requerir coordinación comercial, revisión de disponibilidad,
              permisos y condiciones aeroportuarias. Sky Group Aviation acompaña el proceso para
              explorar alternativas de aviación privada adecuadas a su viaje.
            </p>
            <PremiumButton to="/servicios" variant="tertiary">Conocer servicios</PremiumButton>
          </PublicImageSection>
        </PublicContainer>
      </PublicSection>

      <PublicSection class="final-section">
        <PublicContainer>
          <PublicCTA>
            <template #copy>
              <p class="public-eyebrow">Próximo destino</p>
              <h2>Su próximo destino comienza con Sky Group Aviation.</h2>
              <p>
                Comparta los detalles de su próximo viaje y conozca las alternativas de aviación
                privada disponibles para su itinerario.
              </p>
            </template>
            <template #actions>
              <PremiumButton to="/renta-aeronaves" variant="premium">Solicitar vuelo privado</PremiumButton>
              <PremiumButton to="/servicios" variant="secondary">Conocer nuestros servicios</PremiumButton>
            </template>
          </PublicCTA>
        </PublicContainer>
      </PublicSection>
    </PublicLayout>

    <SiteFooter />
  </div>
</template>

<style scoped>
.coverage-page {
  min-height: 100vh;
  background: var(--public-navy, #07090d);
  color: var(--public-cream, #f6f1e8);
}

.public-image-section h2,
.map-copy h2,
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
.map-copy p,
.final-section p:not(.public-eyebrow) {
  color: var(--public-muted-dark);
  line-height: 1.75;
}

.public-image-section p:not(.public-eyebrow) {
  color: rgba(246, 241, 232, 0.78);
}

.destinations-section,
.map-section {
  background: linear-gradient(180deg, rgba(13, 18, 27, 0.68), rgba(5, 7, 11, 0.44));
}

.section-row {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: clamp(1.5rem, 3vw, 2.4rem);
}

.destination-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.destination-card {
  position: relative;
  display: grid;
  overflow: hidden;
  min-height: 28rem;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  box-shadow: var(--public-shadow);
}

.destination-card::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 20%, rgba(5, 7, 11, 0.9));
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

.destination-card > div {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.6rem;
  align-self: end;
  padding: 1.25rem;
}

.destination-card span,
.region-card h3,
.planning-card span {
  color: var(--public-gold);
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.destination-card h3 {
  margin: 0;
  color: var(--public-white);
  font-family: var(--public-font-heading);
  font-size: 1.65rem;
}

.destination-card p {
  margin: 0;
  color: rgba(246, 241, 232, 0.78);
  line-height: 1.5;
}

.region-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: clamp(1.8rem, 4vw, 3rem);
}

.region-card,
.planning-card {
  display: grid;
  gap: 1rem;
  align-content: start;
  border: 1px solid rgba(242, 216, 141, 0.14);
  border-radius: var(--public-radius);
  padding: clamp(1.25rem, 2.5vw, 2rem);
  background: var(--public-white);
  box-shadow: var(--public-shadow);
}

.region-card h3,
.planning-card h3 {
  margin: 0;
  color: var(--public-ink);
  font-family: var(--public-font-heading);
  font-size: 1.55rem;
}

.region-card p,
.planning-card p {
  margin: 0;
  color: var(--public-muted-dark);
  line-height: 1.65;
}

.region-card ul {
  display: grid;
  gap: 0.7rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.region-card li {
  display: grid;
  gap: 0.1rem;
  border-top: 1px solid rgba(20, 24, 32, 0.08);
  padding-top: 0.7rem;
}

.region-card strong {
  color: var(--public-ink);
}

.region-card li span {
  color: var(--public-muted-dark);
  line-height: 1.45;
}

.map-panel {
  display: grid;
  grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: center;
  border: 1px solid rgba(242, 216, 141, 0.16);
  border-radius: var(--public-radius);
  padding: clamp(1.25rem, 3vw, 2rem);
  background:
    radial-gradient(circle at top right, rgba(242, 216, 141, 0.12), transparent 16rem),
    linear-gradient(180deg, rgba(27, 40, 57, 0.96), rgba(7, 9, 13, 0.96));
  box-shadow: var(--public-shadow);
}

.map-copy h2,
.map-copy p {
  color: var(--public-white);
}

.map-visual {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  min-height: 18rem;
  align-content: center;
  border: 1px solid rgba(246, 241, 232, 0.12);
  border-radius: 16px;
  padding: 1rem;
  background:
    linear-gradient(135deg, rgba(246, 241, 232, 0.08), transparent),
    rgba(255, 255, 255, 0.035);
}

.map-pin {
  display: inline-flex;
  min-height: 3rem;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(242, 216, 141, 0.24);
  border-radius: 12px;
  color: var(--public-gold);
  background: rgba(242, 216, 141, 0.08);
  font-weight: 900;
}

.planning-panel {
  display: grid;
  gap: clamp(1.5rem, 3vw, 2.4rem);
}

.planning-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.planning-card span {
  color: var(--public-gold-deep);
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
  .destination-card img {
    transition: none;
  }
}

@media (max-width: 980px) {
  .section-row,
  .quote-footer {
    align-items: stretch;
    flex-direction: column;
  }

  .destination-grid,
  .region-grid,
  .map-panel,
  .planning-grid {
    grid-template-columns: 1fr;
  }

  .destination-card {
    min-height: 22rem;
  }
}

@media (max-width: 640px) {
  .map-visual {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
