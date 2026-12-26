import { Component, type ErrorInfo, type ReactNode } from 'react'

export interface RepositoryCardErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  /** Named in the console line, to say which card broke. */
  componentName?: string
  /** What the default fallback says. */
  message?: string
}

/** Keeps one broken repository card or row from taking the rest of its list down. */
export class RepositoryCardErrorBoundary extends Component<RepositoryCardErrorBoundaryProps, { hasError: boolean }> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`RepositoryCardErrorBoundary caught an error in ${this.props.componentName || 'component'}:`, error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="repository-card-error" role="alert">
            <p className="text-sm text-muted-foreground">{this.props.message ?? 'Failed to render repository card'}</p>
          </div>
        )
      )
    }

    return this.props.children
  }
}
