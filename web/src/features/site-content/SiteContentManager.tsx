import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FormError } from '../../components/FormError'
import { useToast } from '../../components/toast-context'
import { getApiError, siteContentApi } from '../../services/api'
import { ContentFieldsEditor } from './ContentFieldsEditor'
import { mergeWithDefaults } from './site-content-merge'
import { siteSections, type SiteSectionKey } from './site-content-registry'
import type { AnyFieldSpec, ContentObject } from './site-content-types'
import { SITE_CONTENT_QUERY_KEY, useStoredSiteContent } from './use-site-content'

type ApiErrorState = { message: string; fields: Record<string, string> }
const NO_ERROR: ApiErrorState = { message: '', fields: {} }

type SiteContentManagerProps = {
  /** Section choisie dans le sous-menu « Contenu du site » du menu lateral. */
  activeSection: SiteSectionKey
  /** Sections ayant des modifications non enregistrees (pastille dans le sous-menu). */
  onDirtySectionsChange?: (sections: SiteSectionKey[]) => void
}

/**
 * Gestion du contenu du site (super administrateur) : une section a la fois, enregistrement
 * explicite, annulation des modifications en cours et retour aux textes par defaut.
 */
export function SiteContentManager({ activeSection, onDirtySectionsChange }: SiteContentManagerProps) {
  const storedQuery = useStoredSiteContent()
  // Brouillons par section : les modifications non enregistrees survivent au changement de page.
  const [drafts, setDrafts] = useState<Partial<Record<SiteSectionKey, ContentObject>>>({})

  useEffect(() => {
    onDirtySectionsChange?.(Object.keys(drafts) as SiteSectionKey[])
  }, [drafts, onDirtySectionsChange])

  const stored = storedQuery.data ?? {}
  const definition = siteSections[activeSection]
  const saved: ContentObject = mergeWithDefaults(definition.defaults, stored[activeSection])
  const draft = drafts[activeSection] ?? saved
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  function dropDraft(section: SiteSectionKey) {
    setDrafts((current) => {
      const next = { ...current }
      delete next[section]
      return next
    })
  }

  return (
    <div className="dashboard-grid">
      <section className="panel span-2">
        <h2>Contenu du site</h2>
        <p className="muted">
          Choisis une page dans le sous-menu « Contenu du site ». Les changements sont visibles par tous
          les visiteurs des l'enregistrement. Une page jamais modifiee affiche ses textes par defaut.
        </p>
        {storedQuery.isError && (
          <p className="empty-state">Impossible de charger le contenu enregistre : les textes par defaut sont affiches.</p>
        )}
      </section>
      <SectionEditor
        key={activeSection}
        customized={stored[activeSection] !== undefined}
        description={definition.description}
        dirty={dirty}
        draft={draft}
        fields={definition.fields}
        label={definition.label}
        previewPath={definition.previewPath}
        section={activeSection}
        onChange={(next) =>
          // Revenir exactement au contenu enregistre efface le brouillon (plus de pastille).
          JSON.stringify(next) === JSON.stringify(saved)
            ? dropDraft(activeSection)
            : setDrafts((current) => ({ ...current, [activeSection]: next }))
        }
        onDiscard={() => dropDraft(activeSection)}
        onSaved={() => dropDraft(activeSection)}
      />
    </div>
  )
}

type SectionEditorProps = {
  section: SiteSectionKey
  label: string
  description: string
  previewPath: string
  fields: AnyFieldSpec[]
  draft: ContentObject
  dirty: boolean
  customized: boolean
  onChange: (next: ContentObject) => void
  onDiscard: () => void
  onSaved: () => void
}

function SectionEditor({
  section,
  label,
  description,
  previewPath,
  fields,
  draft,
  dirty,
  customized,
  onChange,
  onDiscard,
  onSaved,
}: SectionEditorProps) {
  const queryClient = useQueryClient()
  const toast = useToast()
  const [error, setError] = useState<ApiErrorState>(NO_ERROR)

  const saveMutation = useMutation({
    mutationFn: () => siteContentApi.update(section, draft),
    onMutate: () => setError(NO_ERROR),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SITE_CONTENT_QUERY_KEY })
      onSaved()
      toast.success('Contenu enregistre', `${label} : les modifications sont en ligne.`)
    },
    onError: (caughtError) => {
      const apiError = getApiError(caughtError)
      setError(apiError)
      toast.error('Contenu non enregistre', apiError.message)
    },
  })
  const resetMutation = useMutation({
    mutationFn: () => siteContentApi.reset(section),
    onMutate: () => setError(NO_ERROR),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: SITE_CONTENT_QUERY_KEY })
      onSaved()
      toast.success('Textes par defaut retablis', `${label} affiche de nouveau ses textes d'origine.`)
    },
    onError: (caughtError) => toast.error('Reinitialisation impossible', getApiError(caughtError).message),
  })
  const busy = saveMutation.isPending || resetMutation.isPending

  function handleReset() {
    if (window.confirm(`Revenir aux textes par defaut pour « ${label} » ? Les textes personnalises seront perdus.`)) {
      resetMutation.mutate()
    }
  }

  return (
    <section aria-label={`Contenu : ${label}`} className="panel span-2 content-editor">
      <div className="content-editor-header">
        <div>
          <h2>{label}</h2>
          <p className="muted">{description}</p>
        </div>
        <span className={`status ${customized ? 'status-approved' : 'status-pending'}`}>
          {customized ? 'Personnalise' : 'Textes par defaut'}
        </span>
      </div>
      <FormError message={error.message} fields={error.fields} />
      <form
        onSubmit={(event) => {
          event.preventDefault()
          saveMutation.mutate()
        }}
      >
        <ContentFieldsEditor fields={fields} idPrefix={`site-${section}`} value={draft} onChange={onChange} />
        <div className="content-editor-actions">
          <button className="button primary" disabled={!dirty || busy} type="submit">
            {saveMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          <button className="button secondary" disabled={!dirty || busy} type="button" onClick={onDiscard}>
            Annuler les modifications
          </button>
          <Link className="button secondary" rel="noreferrer" target="_blank" to={previewPath}>
            Voir la page
          </Link>
          <button className="button danger" disabled={!customized || busy} type="button" onClick={handleReset}>
            Revenir aux textes par defaut
          </button>
        </div>
      </form>
    </section>
  )
}
