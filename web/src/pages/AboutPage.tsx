import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import slideOneImg from '../assets/slide1.jpg'
import slideTwoImg from '../assets/slide2.jpg'
import slideThreeImg from '../assets/slide3.jpg'
import { useSiteContent } from '../features/site-content/use-site-content'

// Icones des valeurs, attribuees dans l'ordre (la liste reprend au debut s'il y a plus de valeurs).
const valueIcons: ReactNode[] = [<ShieldIcon key="shield" />, <PinIcon key="pin" />, <EyeIcon key="eye" />, <HandIcon key="hand" />]

// Photos des etapes du parcours, cadrees sur les personnes.
const journeyImages = [
  { src: slideOneImg, position: '76% 30%' },
  { src: slideTwoImg, position: '70% 35%' },
  { src: slideThreeImg, position: '68% 30%' },
]

export function AboutPage() {
  const content = useSiteContent('about')
  const { hero, values, mission, journey, cta } = content
  const half = Math.ceil(values.items.length / 2)
  const valueColumns = [values.items.slice(0, half), values.items.slice(half)]

  return (
    <div className="about-page">
      <section className="about-banner" aria-labelledby="about-banner-title">
        <SparklesDecor />
        <svg className="about-banner-blob" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 600 400">
          <path d="M600 0v400H0c40-70 110-95 170-110 70-18 95-70 120-130C330 60 420 10 520 18c35 3 60-6 80-18Z" />
        </svg>
        <div className="about-banner-inner">
          <nav className="about-breadcrumb" aria-label="Fil d'Ariane">
            <Link to="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">A propos</span>
          </nav>
          <p className="about-eyebrow">{hero.eyebrow}</p>
          <h1 id="about-banner-title">
            <strong>{hero.title}</strong>
            <span>{hero.highlight}</span>
          </h1>
          <p className="about-banner-text">{hero.body}</p>
        </div>
      </section>

      <section className="about-section about-values" aria-labelledby="about-values-title">
        <div className="about-heading">
          <h2 id="about-values-title">{values.title}</h2>
          <p>{values.body}</p>
          <span className="about-divider" aria-hidden="true" />
        </div>
        <div className="about-values-layout">
          {valueColumns.map((column, columnIndex) => (
            <div className="about-values-column" key={columnIndex}>
              {column.map((value, index) => {
                const position = columnIndex * half + index
                return (
                  <article className="about-value" key={position}>
                    <span className="about-value-icon" aria-hidden="true">
                      {valueIcons[position % valueIcons.length]}
                    </span>
                    <h3>{value.title}</h3>
                    <p>{value.body}</p>
                  </article>
                )
              })}
            </div>
          ))}
          <div className="about-award" aria-label={`${values.cardTitle} : ${values.cardCode}`}>
            <div className="about-award-medal" aria-hidden="true">
              <span>{values.cardTitle}</span>
            </div>
            <strong>{values.cardCode}</strong>
            <p>{values.cardBody}</p>
          </div>
        </div>
      </section>

      <section className="about-section about-mission" aria-labelledby="about-mission-title">
        <div className="about-mission-inner">
          <div className="about-mission-media" aria-hidden="true">
            <img alt="" src={slideTwoImg} style={{ objectPosition: '70% 35%' }} />
            <img alt="" src={slideThreeImg} style={{ objectPosition: '68% 30%' }} />
            <span className="about-mission-handle">
              <CheckIcon />
            </span>
          </div>
          <div className="about-mission-copy">
            <p className="about-eyebrow">{mission.pill}</p>
            <h2 id="about-mission-title">{mission.title}</h2>
            <p>{mission.body}</p>
            <ul className="about-mission-list">
              {mission.items.map((item, index) => (
                <li key={index}>
                  <span className="about-check" aria-hidden="true">
                    <CheckIcon />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link className="button primary" to="/contact">
              {mission.contactCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="about-stats" aria-label="Chiffres cles Jaankha">
        {content.stats.map((item, index) => (
          <div key={index}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </section>

      <section className="about-section about-journey" aria-labelledby="about-journey-title">
        <div className="about-heading">
          <p className="about-eyebrow">{journey.eyebrow}</p>
          <h2 id="about-journey-title">{journey.title}</h2>
          <p>{journey.body}</p>
          <span className="about-divider" aria-hidden="true" />
        </div>
        <ol className="about-steps">
          {journey.items.map((item, index) => {
            const image = journeyImages[index % journeyImages.length]
            return (
              <li className={index % 2 === 1 ? 'about-step raised' : 'about-step'} key={index}>
                <div className="about-step-photo">
                  <img alt="" src={image.src} style={{ objectPosition: image.position }} />
                  <span className="about-step-badge">{item.year}</span>
                </div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="about-cta" aria-labelledby="about-cta-title">
        <SparklesDecor />
        <h2 id="about-cta-title">{cta.title}</h2>
        <p>{cta.body}</p>
        <div className="about-cta-actions">
          <Link className="button primary" to="/providers">
            {cta.primaryCta}
          </Link>
          <Link className="button secondary about-cta-secondary" to="/register">
            {cta.secondaryCta}
          </Link>
        </div>
      </section>
    </div>
  )
}

// Etoiles decoratives (contour), reprises de la banniere de l'accueil.
function SparklesDecor() {
  return (
    <svg className="about-sparkles" aria-hidden="true" fill="none" viewBox="0 0 160 160">
      <path d="M58 8c4 30 14 40 44 44-30 4-40 14-44 44-4-30-14-40-44-44 30-4 40-14 44-44Z" />
      <path d="M118 84c2 16 8 22 24 24-16 2-22 8-24 24-2-16-8-22-24-24 16-2 22-8 24-24Z" />
      <path d="M30 112c1.5 11 5.5 15 16 16.5-10.5 1.5-14.5 5.5-16 16.5-1.5-11-5.5-15-16-16.5 10.5-1.5 14.5-5.5 16-16.5Z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="m6 12.5 4 4 8-9" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M12 3 5 6v5.5c0 4.4 3 8.2 7 9.5 4-1.3 7-5.1 7-9.5V6l-7-3Z" />
      <path d="m8.8 12 2.2 2.2 4.4-4.6" />
    </svg>
  )
}

function PinIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function HandIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M3 13.5h3.5l3.2 2.4c.6.4 1.4.4 1.9-.2.5-.6.4-1.5-.2-2L9 11.8" />
      <path d="M6.5 13.5V9.8l4-2.3 2.6.8 4.4-2.3 3 4.6-3.8 3.4" />
      <path d="M11.6 15.7 14 17.5c.6.4 1.4.3 1.9-.3.4-.6.3-1.4-.2-1.8" />
      <path d="m15.7 15.4.7.5c.6.4 1.4.3 1.8-.3.4-.6.3-1.4-.3-1.8l-.3-.2" />
    </svg>
  )
}
