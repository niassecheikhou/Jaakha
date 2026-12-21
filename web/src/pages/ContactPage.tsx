import { useState, type FormEvent } from 'react'
import { useToast } from '../components/toast-context'
import { MailIcon, PhoneIcon, PinIcon } from '../features/contact/ContactIcons'
import type { ContactContent } from '../features/site-content/sections/contact'
import { useSiteContent } from '../features/site-content/use-site-content'
import { contactApi, getApiError } from '../services/api'
import { emailPattern, emailPatternHint } from '../utils/validation'

export function ContactPage() {
  const content = useSiteContent('contact')
  const contactCards = buildContactCards(content)
  const mapQuery = encodeURIComponent(content.address.value)
  const toast = useToast()
  const [sent, setSent] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    setSent(false)
    setIsSubmitting(true)

    try {
      await contactApi.create({
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        phone: String(formData.get('phone') ?? ''),
        company: String(formData.get('company') ?? ''),
        message: String(formData.get('message') ?? ''),
      })
      form.reset()
      setSent(true)
      toast.success('Message recu', 'Merci, notre equipe vous recontactera rapidement.')
    } catch (caughtError) {
      toast.error('Message non envoye', getApiError(caughtError).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <p className="eyebrow">{content.hero.eyebrow}</p>
        <h1>{content.hero.title}</h1>
        <p>{content.hero.body}</p>
      </section>

      <section className="contact-cards" aria-label="Coordonnees Jaankha">
        {contactCards.map((card) => (
          <article key={card.href}>
            <span>{card.icon}</span>
            <p>{card.label}</p>
            <a href={card.href} rel="noreferrer" target={card.href.startsWith('http') ? '_blank' : undefined}>
              {card.value}
            </a>
          </article>
        ))}
      </section>

      <section className="contact-panel">
        <div className="contact-map" aria-label="Carte de Dakar">
          <iframe
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            title="Localisation Jaankha a Dakar"
          />
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <div>
            <p className="eyebrow">{content.form.eyebrow}</p>
            <h2>{content.form.title}</h2>
          </div>
          <div className="contact-form-grid">
            <input name="name" placeholder="Votre nom" required />
            <input name="email" placeholder="Votre courriel" required type="email" pattern={emailPattern} title={emailPatternHint} maxLength={255} />
            <input name="phone" placeholder="Mobile" />
            <input name="company" placeholder="Entreprise" />
          </div>
          <textarea name="message" placeholder="Message" required rows={7} />
          <button className="button primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Envoi en cours...' : 'Envoyer un message ->'}
          </button>
          {sent && <p className="contact-form-success">Votre message a bien ete pris en compte.</p>}
        </form>
      </section>
    </div>
  )
}

// Cartes de coordonnees : les liens (appel, email, carte) sont deduits des valeurs saisies.
function buildContactCards(content: ContactContent) {
  return [
    {
      icon: <PhoneIcon />,
      label: content.phone.label,
      value: content.phone.value,
      href: `tel:${content.phone.value.replace(/[^\d+]/g, '')}`,
    },
    {
      icon: <MailIcon />,
      label: content.email.label,
      value: content.email.value,
      href: `mailto:${content.email.value.trim()}`,
    },
    {
      icon: <PinIcon />,
      label: content.address.label,
      value: content.address.value,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.address.value)}`,
    },
  ]
}
