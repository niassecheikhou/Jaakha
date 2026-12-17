import type { ReactNode } from 'react'
import type { AnyFieldSpec, ContentObject, ContentValue } from './site-content-types'

// Limites alignees sur celles de l'API (StructureLimitsRule cote backend).
export const MAX_LIST_ITEMS = 30
export const MAX_TEXT_LENGTH = 3000

type EditorProps = {
  fields: AnyFieldSpec[]
  value: ContentObject
  idPrefix: string
  onChange: (next: ContentObject) => void
}

function asText(value: ContentValue | undefined) {
  return typeof value === 'string' ? value : ''
}

function asList(value: ContentValue | undefined) {
  return Array.isArray(value) ? value : []
}

function asObject(value: ContentValue | undefined): ContentObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : {}
}

/** Nouvel element de liste, construit a partir de la description de ses champs (textes vides). */
function blankItem(fields: AnyFieldSpec[]): ContentObject {
  return Object.fromEntries(
    fields.map((field) => {
      if (field.kind === 'text') return [field.key, '']
      if (field.kind === 'group') return [field.key, blankItem(field.fields)]
      return [field.key, []]
    }),
  )
}

function moveItem<T>(items: T[], from: number, to: number) {
  const next = [...items]
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved)
  return next
}

/**
 * Formulaire genere a partir de la description des champs d'une section.
 * Il ne connait aucune page du site : ajouter ou modifier une section ne demande pas de le toucher.
 */
export function ContentFieldsEditor({ fields, value, idPrefix, onChange }: EditorProps) {
  function update(key: string, next: ContentValue) {
    onChange({ ...value, [key]: next })
  }

  return (
    <div className="content-editor-fields">
      {fields.map((field) => {
        const id = `${idPrefix}-${field.key}`
        switch (field.kind) {
          case 'text':
            return (
              <TextField
                hint={field.hint}
                id={id}
                key={field.key}
                label={field.label}
                multiline={field.multiline}
                value={asText(value[field.key])}
                onChange={(next) => update(field.key, next)}
              />
            )
          case 'textList':
            return (
              <ListField
                id={id}
                itemLabel={field.itemLabel}
                items={asList(value[field.key])}
                key={field.key}
                label={field.label}
                newItem={() => ''}
                renderItem={(item, itemId, onItemChange) => (
                  <TextField
                    id={itemId}
                    label={field.itemLabel}
                    multiline={field.multiline}
                    value={asText(item)}
                    onChange={onItemChange}
                  />
                )}
                onChange={(next) => update(field.key, next)}
              />
            )
          case 'list':
            return (
              <ListField
                id={id}
                itemLabel={field.itemLabel}
                items={asList(value[field.key])}
                key={field.key}
                label={field.label}
                newItem={() => blankItem(field.fields)}
                renderItem={(item, itemId, onItemChange) => (
                  <ContentFieldsEditor fields={field.fields} idPrefix={itemId} value={asObject(item)} onChange={onItemChange} />
                )}
                onChange={(next) => update(field.key, next)}
              />
            )
          case 'group':
            return (
              <fieldset className="content-editor-group" key={field.key}>
                <legend>{field.label}</legend>
                <ContentFieldsEditor
                  fields={field.fields}
                  idPrefix={id}
                  value={asObject(value[field.key])}
                  onChange={(next) => update(field.key, next)}
                />
              </fieldset>
            )
          default:
            return null
        }
      })}
    </div>
  )
}

type TextFieldProps = {
  id: string
  label: string
  value: string
  multiline?: boolean
  hint?: string
  onChange: (next: string) => void
}

function TextField({ id, label, value, multiline, hint, onChange }: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  return (
    <label className="content-editor-text" htmlFor={id}>
      <span>{label}</span>
      {multiline ? (
        <textarea
          aria-describedby={hintId}
          id={id}
          maxLength={MAX_TEXT_LENGTH}
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          aria-describedby={hintId}
          id={id}
          maxLength={MAX_TEXT_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint && (
        <small className="muted" id={hintId}>
          {hint}
        </small>
      )}
    </label>
  )
}

type ListFieldProps = {
  id: string
  label: string
  itemLabel: string
  items: ContentValue[]
  newItem: () => ContentValue
  renderItem: (item: ContentValue, itemId: string, onItemChange: (next: ContentValue) => void) => ReactNode
  onChange: (next: ContentValue[]) => void
}

function ListField({ id, label, itemLabel, items, newItem, renderItem, onChange }: ListFieldProps) {
  return (
    <fieldset className="content-editor-group content-editor-list">
      <legend>
        {label} <span className="muted">({items.length})</span>
      </legend>
      {items.map((item, index) => {
        const itemId = `${id}-${index}`
        return (
          <div className="content-editor-item" key={itemId}>
            <div className="content-editor-item-header">
              <strong>
                {itemLabel} {index + 1}
              </strong>
              <div className="content-editor-item-actions">
                <button
                  aria-label={`Monter ${itemLabel.toLowerCase()} ${index + 1}`}
                  className="link-button"
                  disabled={index === 0}
                  type="button"
                  onClick={() => onChange(moveItem(items, index, index - 1))}
                >
                  Monter
                </button>
                <button
                  aria-label={`Descendre ${itemLabel.toLowerCase()} ${index + 1}`}
                  className="link-button"
                  disabled={index === items.length - 1}
                  type="button"
                  onClick={() => onChange(moveItem(items, index, index + 1))}
                >
                  Descendre
                </button>
                <button
                  aria-label={`Supprimer ${itemLabel.toLowerCase()} ${index + 1}`}
                  className="link-button content-editor-remove"
                  type="button"
                  onClick={() => onChange(items.filter((_, position) => position !== index))}
                >
                  Supprimer
                </button>
              </div>
            </div>
            {renderItem(item, itemId, (next) => onChange(items.map((current, position) => (position === index ? next : current))))}
          </div>
        )
      })}
      <button
        className="button secondary content-editor-add"
        disabled={items.length >= MAX_LIST_ITEMS}
        type="button"
        onClick={() => onChange([...items, newItem()])}
      >
        + Ajouter {itemLabel.toLowerCase()}
      </button>
    </fieldset>
  )
}
