// Types du contenu editable du site (textes des pages publiques, de l'en-tete et du pied de page).

/** Valeur JSON acceptee par l'API : uniquement des textes, des listes et des groupes de champs. */
export type ContentValue = string | ContentValue[] | ContentObject
export type ContentObject = { [key: string]: ContentValue }

/**
 * Description d'un champ de l'editeur, verifiee par TypeScript contre le type de la section :
 * une cle inconnue ou un type de champ incompatible est une erreur de compilation.
 * - text : un texte (multiline pour une zone de texte) ;
 * - textList : une liste de textes ;
 * - list : une liste d'elements composes de plusieurs champs ;
 * - group : un groupe de champs.
 */
export type FieldSpec<T> = {
  [K in keyof T & string]: T[K] extends string
    ? { kind: 'text'; key: K; label: string; multiline?: boolean; hint?: string }
    : T[K] extends string[]
      ? { kind: 'textList'; key: K; label: string; itemLabel: string; multiline?: boolean }
      : T[K] extends (infer Item)[]
        ? { kind: 'list'; key: K; label: string; itemLabel: string; fields: FieldSpec<Item>[] }
        : { kind: 'group'; key: K; label: string; fields: FieldSpec<T[K]>[] }
}[keyof T & string]

/** Meme description sans le lien avec le type de la section : c'est ce que manipule l'editeur generique. */
export type AnyFieldSpec =
  | { kind: 'text'; key: string; label: string; multiline?: boolean; hint?: string }
  | { kind: 'textList'; key: string; label: string; itemLabel: string; multiline?: boolean }
  | { kind: 'list'; key: string; label: string; itemLabel: string; fields: AnyFieldSpec[] }
  | { kind: 'group'; key: string; label: string; fields: AnyFieldSpec[] }

/** Une section editable : textes par defaut et description des champs de son formulaire. */
export type SectionDefinition<T> = {
  label: string
  description: string
  /** Page ou voir le resultat (bouton « Voir la page » de l'editeur). */
  previewPath: string
  defaults: T
  fields: FieldSpec<T>[]
}

export type StatItem = { value: string; label: string }
export type TitledText = { title: string; body: string }
