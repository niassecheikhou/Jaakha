import { Link } from 'react-router-dom'
import servicesHero from '../assets/slide2.jpg'
import type { ServiceOffer } from '../features/site-content/sections/services'
import { useSiteContent } from '../features/site-content/use-site-content'

export function ServicesPage() {
  const content = useSiteContent('services')

  return (
    <div className="services-page">
      <section className="services-hero">
        <div className="services-hero-copy">
          <p className="eyebrow">{content.hero.eyebrow}</p>
          <h1>{content.hero.title}</h1>
          <p>{content.hero.body}</p>
          <div>
            <Link className="button primary" to="/providers">
              {content.hero.primaryCta}
            </Link>
            <Link className="button secondary" to="/register">
              {content.hero.secondaryCta}
            </Link>
          </div>
        </div>
        <div className="services-hero-media">
          <img src={servicesHero} alt="Equipe de nettoyage Jaankha" />
        </div>
      </section>

      <section className="services-offers">
        <div className="services-section-heading">
          <p className="eyebrow">{content.offers.eyebrow}</p>
          <h2>{content.offers.title}</h2>
          <p>{content.offers.body}</p>
        </div>
        <div className="services-offers-grid">
          {content.offers.items.map((service, index) => (
            <article className="services-offer-card" key={index}>
              <span>{service.code}</span>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              <OfferLink offer={service} />
            </article>
          ))}
        </div>
      </section>

      <section className="services-values">
        <div className="services-section-heading">
          <p className="eyebrow">{content.values.eyebrow}</p>
          <h2>{content.values.title}</h2>
        </div>
        <div className="services-values-grid">
          {content.values.items.map((value, index) => (
            <article key={index}>
              <h3>{value.title}</h3>
              <p>{value.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="services-mission-vision">
        <div>
          <p className="eyebrow">{content.mission.eyebrow}</p>
          <h2>{content.mission.title}</h2>
          <ul>
            {content.mission.items.map((mission, index) => (
              <li key={index}>{mission}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow">{content.vision.eyebrow}</p>
          <h2>{content.vision.title}</h2>
          <p>{content.vision.body}</p>
        </div>
      </section>
    </div>
  )
}

// Lien d'une offre : page du site (navigation interne), adresse externe (nouvel onglet) ou "#".
// Les liens dangereux (javascript:...) sont refuses par l'API a l'enregistrement.
// Double securite a l'affichage : tout lien non reconnu devient "#".
const SAFE_EXTERNAL_LINK = /^(#|https?:\/\/|mailto:|tel:)/i

function OfferLink({ offer }: { offer: ServiceOffer }) {
  if (offer.href.startsWith('/') && !offer.href.startsWith('//')) {
    return <Link to={offer.href}>{offer.actionLabel}</Link>
  }
  const href = SAFE_EXTERNAL_LINK.test(offer.href) ? offer.href : '#'
  const external = /^https?:\/\//i.test(href)
  return (
    <a href={href} rel={external ? 'noreferrer' : undefined} target={external ? '_blank' : undefined}>
      {offer.actionLabel}
    </a>
  )
}
