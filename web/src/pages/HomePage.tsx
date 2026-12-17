import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import slideOneImg from '../assets/slide1.jpg'
import slideTwoImg from '../assets/slide2.jpg'
import slideThreeImg from '../assets/slide3.jpg'

// Photos qui defilent dans le cercle de la banniere (cadrage centre sur les personnes).
const bannerImages = [
  { src: slideOneImg, position: '76% 30%' },
  { src: slideTwoImg, position: '70% 35%' },
  { src: slideThreeImg, position: '68% 30%' },
]

const bannerChecks = [
  'Profils verifies par notre equipe',
  'Reservations suivies de bout en bout',
  'Avis laisses apres chaque mission',
]

const serviceStats = [
  { value: '80', label: 'Prestataires inscrits' },
  { value: '14', label: 'Zones couvertes a Dakar' },
  { value: '1K+', label: 'Reservations visees' },
  { value: '4.8/5', label: 'Objectif satisfaction' },
]

const services = [
  {
    title: 'Profils verifies',
    body: 'Chaque prestataire peut etre controle et valide avant d’apparaitre dans la recherche publique.',
    icon: 'ID',
  },
  {
    title: 'Reservation claire',
    body: 'Les demandes suivent un statut simple pour savoir exactement ou en est la prestation.',
    icon: 'RDV',
  },
  {
    title: 'Recherche locale',
    body: 'Filtrez par zone, tarif, disponibilite et competence pour trouver la bonne personne rapidement.',
    icon: 'DKR',
  },
  {
    title: 'Avis apres mission',
    body: 'Les notes sont rattachees aux prestations terminees pour garder des retours utiles et fiables.',
    icon: '5/5',
  },
]

const steps = [
  'Cherchez un prestataire selon votre zone et votre besoin.',
  'Consultez son profil, son tarif, ses disponibilites et ses avis.',
  'Envoyez une demande de reservation et suivez son statut.',
  'Notez la prestation une fois la mission terminee.',
]

const partners = ['Dakar Services', 'Teranga RH', 'Maison Pro', 'Djom App', 'Sunu Work', 'Baobab Care']

const testimonials = [
  {
    quote: 'J’ai pu trouver une aide fiable pour la maison sans passer par dix appels.',
    name: 'Aissatou',
    role: 'Employeure a Mermoz',
  },
  {
    quote: 'Le suivi des demandes rend les missions beaucoup plus simples a organiser.',
    name: 'Mamadou',
    role: 'Prestataire a Grand Yoff',
  },
  {
    quote: 'Les profils avec avis aident a choisir avec plus de confiance.',
    name: 'Fatou',
    role: 'Employeure a Plateau',
  },
]

export function HomePage() {
  const [activeImage, setActiveImage] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveImage((current) => (current + 1) % bannerImages.length)
    }, 5200)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="public-home">
      <section className="home-banner" aria-label="Banniere Jaankha">
        <SparklesDecor />
        <svg className="home-banner-blob" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 600 400">
          <path d="M600 0v400H0c40-70 110-95 170-110 70-18 95-70 120-130C330 60 420 10 520 18c35 3 60-6 80-18Z" />
        </svg>
        <div className="home-banner-inner">
          <div className="home-banner-copy">
            <p className="home-banner-eyebrow">Services a domicile a Dakar</p>
            <h1>
              <strong>Services</strong>
              <span>a domicile</span>
              <span>de confiance</span>
            </h1>
            <ul className="home-banner-checks">
              {bannerChecks.map((check) => (
                <li key={check}>
                  <span className="home-banner-check" aria-hidden="true">
                    <CheckIcon />
                  </span>
                  {check}
                </li>
              ))}
            </ul>
            <div className="home-banner-actions">
              <Link className="button primary" to="/providers">
                Trouver un prestataire
              </Link>
              <Link className="home-banner-story" to="/about">
                <span className="home-banner-play" aria-hidden="true">
                  <PlayIcon />
                </span>
                Notre histoire
              </Link>
            </div>
          </div>
          <div className="home-banner-visual" aria-hidden="true">
            <div className="home-banner-circle">
              {bannerImages.map((image, index) => (
                <img
                  alt=""
                  className={index === activeImage ? 'active' : ''}
                  key={image.src}
                  src={image.src}
                  style={{ objectPosition: image.position }}
                />
              ))}
            </div>
            <span className="home-banner-bubble home-banner-bubble-top">
              <BroomIcon />
            </span>
            <span className="home-banner-bubble home-banner-bubble-accent">
              <ShieldIcon />
            </span>
            <span className="home-banner-bubble home-banner-bubble-bottom">
              <HomeIcon />
            </span>
          </div>
        </div>
      </section>

      <section className="stats-band" aria-label="Chiffres cles">
        {serviceStats.map((item) => (
          <div key={item.label}>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </section>

      <section className="landing-section">
        <div className="center-heading">
          <p className="eyebrow">Nos services</p>
          <h2>
            Une plateforme complete
            <span> pour reserver sereinement</span>
          </h2>
          <p>
            Une experience simple qui combine recherche, verification, reservation et avis
            pour faciliter les prestations du quotidien.
          </p>
        </div>
        <div className="services-grid">
          {services.map((service) => (
            <article className="service-card" key={service.title}>
              <span className="service-icon">{service.icon}</span>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="vision-section">
        <div>
          <p className="eyebrow">Vision</p>
          <h2>Structurer le marche local des services a domicile</h2>
        </div>
        <p>
          Notre ambition est de rendre les prestations locales plus accessibles, plus
          transparentes et plus dignes pour chaque acteur : l’employeur gagne du temps,
          le prestataire gagne en visibilite, et l’administrateur garde un cadre clair
          pour valider, moderer et accompagner.
        </p>
      </section>

      <section className="landing-section">
        <div className="center-heading">
          <p className="eyebrow">Comment ca marche</p>
          <h2>Un parcours en quatre etapes</h2>
        </div>
        <div className="steps-grid">
          {steps.map((step, index) => (
            <article className="step-card" key={step}>
              <span>{index + 1}</span>
              <p>{step}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <div className="center-heading">
          <p className="eyebrow">Nos partenaires</p>
          <h2>Un reseau local qui grandit</h2>
        </div>
        <div className="logo-slider" aria-label="Logos partenaires">
          <div className="slider-track">
            {[...partners, ...partners].map((partner, index) => (
              <span className="partner-logo" key={`${partner}-${index}`}>
                {partner}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section">
        <div className="center-heading">
          <p className="eyebrow">Temoignages</p>
          <h2>Ce que les premiers utilisateurs recherchent</h2>
        </div>
        <div className="testimonial-slider">
          <div className="testimonial-track">
            {[...testimonials, ...testimonials].map((testimonial, index) => (
              <article className="testimonial-card" key={`${testimonial.name}-${index}`}>
                <p>{testimonial.quote}</p>
                <strong>{testimonial.name}</strong>
                <span>{testimonial.role}</span>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

// Etoiles decoratives (contour) en haut a gauche de la banniere.
function SparklesDecor() {
  return (
    <svg className="home-banner-sparkles" aria-hidden="true" fill="none" viewBox="0 0 160 160">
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

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M8 5.5v13l10.5-6.5L8 5.5Z" />
    </svg>
  )
}

function BroomIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M20 3 12.5 10.5" />
      <path d="M9.5 9.5 14.5 14.5 11 21c-2.8-.4-5-1.6-6.6-3.4L3 16l3.2-1.4L9.5 9.5Z" />
      <path d="m7 17 2-2M10 19l1.5-2" />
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

function HomeIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M4 11 12 4l8 7" />
      <path d="M6 9.5V20h12V9.5" />
      <path d="M10 20v-5h4v5" />
    </svg>
  )
}
