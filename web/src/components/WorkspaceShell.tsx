import { useState, type ReactNode } from 'react'
import { useLogout } from '../hooks/use-logout'
import { UserAvatar } from './UserAvatar'

/** Sous-menu d'un element : affiche sous son parent quand celui-ci est actif. */
export type WorkspaceNavSubItem = {
  id: string
  label: string
  /** Pastille discrete (ex. modifications non enregistrees). */
  marked?: boolean
}

export type WorkspaceNavItem<T extends string> = {
  id: T
  label: string
  icon: ReactNode
  badge?: string
  children?: WorkspaceNavSubItem[]
}

type WorkspaceShellProps<T extends string> = {
  title: string
  eyebrow: string
  userName: string
  items: WorkspaceNavItem<T>[]
  activeItem: T
  activeSubItem?: string
  children: ReactNode
  onSelect: (item: T) => void
  onSelectSubItem?: (item: T, subItem: string) => void
}

export function WorkspaceShell<T extends string>({
  title,
  eyebrow,
  userName,
  items,
  activeItem,
  activeSubItem,
  children,
  onSelect,
  onSelectSubItem,
}: WorkspaceShellProps<T>) {
  const logout = useLogout()
  // Sous-menus replies par l'utilisateur ; un sous-menu n'est deplie que sous l'element actif.
  const [collapsed, setCollapsed] = useState<ReadonlySet<T>>(() => new Set())

  function handleItemClick(item: WorkspaceNavItem<T>) {
    const hasSubItems = (item.children?.length ?? 0) > 0
    if (hasSubItems && activeItem === item.id) {
      // Element deja actif : un clic ouvre ou replie son sous-menu.
      setCollapsed((current) => {
        const next = new Set(current)
        if (next.has(item.id)) next.delete(item.id)
        else next.add(item.id)
        return next
      })
      return
    }
    if (hasSubItems) {
      setCollapsed((current) => {
        if (!current.has(item.id)) return current
        const next = new Set(current)
        next.delete(item.id)
        return next
      })
    }
    onSelect(item.id)
  }

  return (
    <section className="workspace-shell">
      <aside className="workspace-sidebar" aria-label={`Navigation ${title}`}>
        <div className="workspace-user-card">
          <UserAvatar name={userName} />
          <strong>{userName}</strong>
        </div>
        <nav className="workspace-nav">
          {items.map((item) => {
            const active = activeItem === item.id
            const subItems = item.children ?? []
            const expanded = active && subItems.length > 0 && !collapsed.has(item.id)
            return (
              <div className="workspace-nav-entry" key={item.id}>
                <button
                  aria-current={active && subItems.length === 0 ? 'page' : undefined}
                  aria-expanded={subItems.length > 0 ? expanded : undefined}
                  className={active ? 'active' : ''}
                  type="button"
                  onClick={() => handleItemClick(item)}
                >
                  <span className="workspace-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && <strong>{item.badge}</strong>}
                  {subItems.length > 0 && <ChevronIcon open={expanded} />}
                </button>
                {expanded && (
                  <div className="workspace-subnav" role="group" aria-label={item.label}>
                    {subItems.map((subItem) => (
                      <button
                        aria-current={activeSubItem === subItem.id ? 'page' : undefined}
                        className={activeSubItem === subItem.id ? 'active' : ''}
                        key={subItem.id}
                        type="button"
                        onClick={() => onSelectSubItem?.(item.id, subItem.id)}
                      >
                        <span>{subItem.label}</span>
                        {subItem.marked && <span className="workspace-subnav-mark" title="Modifications non enregistrees" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>
        <button className="workspace-logout" type="button" onClick={logout}>
          <span className="workspace-nav-icon">
            <LogoutIcon />
          </span>
          <span>Deconnexion</span>
        </button>
      </aside>
      <div className="workspace-content">
        <div className="section-heading workspace-heading">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" className={`workspace-nav-chevron ${open ? 'open' : ''}`} fill="none" viewBox="0 0 24 24">
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5M21 12H9" />
    </svg>
  )
}
