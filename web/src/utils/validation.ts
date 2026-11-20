// Regles de validation partagees par les formulaires (meme regle cote backend : ValidationPatterns.java).

// Email au format nom@domaine.extension, extension d'au moins 2 lettres.
// type="email" seul accepte "nom@gm" (sans extension) : ce motif le refuse.
// Ecrit pour l'attribut HTML pattern (compile avec le drapeau "v" : les "-" des classes sont echappes).
export const emailPattern = '[A-Za-z0-9._%+\\-]+@[A-Za-z0-9\\-]+(\\.[A-Za-z0-9\\-]+)*\\.[A-Za-z]{2,}'

export const emailPatternHint = 'Adresse email complete, par exemple nom@gmail.com'

const emailRegex = new RegExp(`^${emailPattern}$`)

export function isValidEmail(value: string) {
  return emailRegex.test(value.trim())
}
