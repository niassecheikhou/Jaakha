import { Link } from 'react-router-dom'
import heroImg from '../assets/hero.png'
import { useSiteContent } from '../features/site-content/use-site-content'

export function AboutPage() {
  const content = useSiteContent('about')

  return (
    <div className="about-page">
      <section className="about-hero">
        <h1>
          {content.hero.title}
          <span>{content.hero.highlight}</span>
        </h1>
        <p>{content.hero.body}</p>
      </section>

      <section className="about-stats" aria-label="Chiffres cles Jaankha">
        {content.stats.map((item, index) => (
          <div key={index}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </section>

      <section className="about-mission">
        <div className="about-copy">
          <span className="about-pill">{content.mission.pill}</span>
          <h2>{content.mission.title}</h2>
          <p>{content.mission.body}</p>
          <div className="about-mission-list">
            {content.mission.items.map((mission, index) => (
              <article key={index}>
                <span>✓</span>
                <div>
                  <h3>{mission.title}</h3>
                  <p>{mission.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="about-visual">
          <img src={heroImg} alt="Illustration Jaankha des services a domicile a Dakar" />
          <div className="about-floating-card">
            <span>{content.mission.cardCode}</span>
            <strong>{content.mission.cardTitle}</strong>
            <p>{content.mission.cardBody}</p>
          </div>
        </div>
      </section>

      <section className="about-values">
        <div className="about-section-heading">
          <h2>{content.values.title}</h2>
          <p>{content.values.body}</p>
        </div>
        <div className="about-values-grid">
          {content.values.items.map((value, index) => (
            <article key={index}>
              <span>{value.icon}</span>
              <h3>{value.title}</h3>
              <p>{value.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-journey">
        <div className="about-section-heading">
          <h2>{content.journey.title}</h2>
          <p>{content.journey.body}</p>
        </div>
        <div className="about-timeline">
          {content.journey.items.map((item, index) => (
            <article className={index % 2 === 0 ? 'left' : 'right'} key={index}>
              <span className="timeline-dot" />
              <div>
                <strong>{item.year}</strong>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <h2>{content.cta.title}</h2>
        <p>{content.cta.body}</p>
        <div>
          <Link className="button secondary" to="/providers">
            {content.cta.primaryCta}
          </Link>
          <Link className="button secondary" to="/register">
            {content.cta.secondaryCta}
          </Link>
        </div>
      </section>
    </div>
  )
}
