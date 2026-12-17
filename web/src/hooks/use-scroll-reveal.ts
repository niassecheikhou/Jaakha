import { type RefObject, useEffect } from 'react'

// Blocs animes a leur entree dans l'ecran : sections, cartes et panneaux du contenu principal.
const BLOCK_SELECTOR = 'section, article, .panel'
// Zones jamais animees : banniere d'accueil (deja visible), fenetres modales et menus flottants.
const EXCLUDED_SELECTOR = '.home-banner, .about-banner, [role="dialog"], .notification-popover, .workspace-shell > aside'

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

    function scan() {
      container.querySelectorAll(BLOCK_SELECTOR).forEach((element) => {
        if (element.classList.contains('reveal') || !isTopLevelBlock(element)) return
        element.classList.add('reveal')
        // Index des cartes dans leur grille, pour un leger decalage (plafonne a 6).
        element.querySelectorAll('article').forEach((card) => {
          const siblings = card.parentElement ? Array.from(card.parentElement.children) : [card]
          const index = Math.min(siblings.indexOf(card), 6)
          ;(card as HTMLElement).style.setProperty('--reveal-index', String(index))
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
