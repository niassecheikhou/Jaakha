import { type RefObject, useEffect } from 'react'

// Blocs animes a leur entree dans l'ecran : sections, cartes et panneaux du contenu principal.
const BLOCK_SELECTOR = 'section, article, .panel'
// Zones jamais animees : banniere d'accueil (deja visible), fenetres modales et menus flottants.
const EXCLUDED_SELECTOR = '.home-banner, .about-banner, [role="dialog"], .notification-popover, .workspace-shell > aside'
// Elements decales les uns apres les autres dans un bloc : cartes et elements de liste.
const STAGGER_SELECTOR = 'article, li'
// Chiffres cles animes en compteur (ex. « 500+ » compte de 0 a 500, « 4,8/5 » de 0 a 4,8).
const COUNTER_SELECTOR = '.stats-band strong, .about-stats strong'
const COUNTER_DURATION_MS = 1600

/**
 * Animation d'apparition au defilement pour tout le site.
 * Seuls les blocs de plus haut niveau recoivent la classe `reveal` (pas d'animation imbriquee) ;
 * leurs cartes (`article`) apparaissent ensuite en decale grace a la variable CSS `--reveal-index`.
 * Les contenus charges plus tard (requetes API) sont pris en compte via un MutationObserver.
 */
export function useScrollReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const current = containerRef.current
    if (!current) return
    const container: HTMLElement = current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            entry.target.querySelectorAll(COUNTER_SELECTOR).forEach(animateCounter)
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )

    function isTopLevelBlock(element: Element) {
      if (element.closest(EXCLUDED_SELECTOR)) return false
      const parentBlock = element.parentElement?.closest(BLOCK_SELECTOR)
      return !parentBlock || !container.contains(parentBlock)
    }

    // Blocs suivis par CET observateur : apres un nettoyage (ex. double execution des effets de
    // React en developpement), les blocs deja marques mais pas encore visibles sont re-observes.
    const observed = new WeakSet<Element>()

    function scan() {
      container.querySelectorAll(BLOCK_SELECTOR).forEach((element) => {
        if (observed.has(element) || element.classList.contains('is-visible') || !isTopLevelBlock(element)) return
        observed.add(element)
        element.classList.add('reveal')
        // Rang de chaque carte ou element de liste parmi ses voisins, pour le decalage (plafonne a 8).
        element.querySelectorAll(STAGGER_SELECTOR).forEach((item) => {
          const siblings = item.parentElement ? Array.from(item.parentElement.children) : [item]
          const index = Math.min(siblings.indexOf(item), 8)
          ;(item as HTMLElement).style.setProperty('--reveal-index', String(index))
        })
        observer.observe(element)
      })
    }

    scan()
    // Regroupe les rescans quand React modifie beaucoup de noeuds d'un coup.
    let frame = 0
    const mutationObserver = new MutationObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(scan)
    })
    mutationObserver.observe(container, { childList: true, subtree: true })

    return () => {
      cancelAnimationFrame(frame)
      mutationObserver.disconnect()
      observer.disconnect()
    }
  }, [containerRef])
}

const COUNTER_PATTERN = /^(\d+(?:[.,]\d+)?)(.*)$/s

/**
 * Fait defiler un chiffre cle de 0 jusqu'a sa valeur. Seul le noeud texte existant est modifie
 * (React garde la main dessus) ; si React change le texte pendant l'animation, elle s'arrete.
 */
function animateCounter(element: Element) {
  const child = element.firstChild
  if (!(child instanceof Text) || child !== element.lastChild) return
  const node: Text = child
  const original = node.nodeValue ?? ''
  const match = COUNTER_PATTERN.exec(original.trim())
  if (!match) return
  const [, numberText, suffix] = match
  const separator = numberText.includes(',') ? ',' : '.'
  const decimals = numberText.split(/[.,]/)[1]?.length ?? 0
  const target = Number(numberText.replace(',', '.'))
  if (!Number.isFinite(target) || target === 0) return

  const start = performance.now()
  let written = original
  const format = (value: number) => value.toFixed(decimals).replace('.', separator) + suffix

  function step(now: number) {
    if (node.nodeValue !== written) return
    const progress = Math.min((now - start) / COUNTER_DURATION_MS, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    written = progress < 1 ? format(target * eased) : original
    node.nodeValue = written
    if (progress < 1) requestAnimationFrame(step)
  }

  written = format(0)
  node.nodeValue = written
  requestAnimationFrame(step)
}
