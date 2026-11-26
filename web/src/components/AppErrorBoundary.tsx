import { Component, type ErrorInfo, type ReactNode } from 'react'

type AppErrorBoundaryState = { error: Error | null }

// Evite la page blanche : une erreur de rendu affiche un message et un bouton de rechargement
// (cas typique : onglet ouvert pendant une mise a jour de l'application).
export class AppErrorBoundary extends Component<{ children: ReactNode }, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Erreur d\'affichage Jaankha', error, info.componentStack)
  }

  render() {
    if (!this.state.error) {
      return this.props.children
    }
    return (
      <main className="app-error-screen" role="alert">
        <h1>Un probleme d'affichage est survenu</h1>
        <p>Recharge la page. Si le probleme continue, transmets ce message a l'equipe :</p>
        <pre>{this.state.error.message}</pre>
        <button className="button primary" type="button" onClick={() => window.location.reload()}>
          Recharger la page
        </button>
      </main>
    )
  }
}
