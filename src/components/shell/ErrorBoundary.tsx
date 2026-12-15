import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected application error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('M360 ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--m360-bg)] text-[var(--m360-text)]">
          <div className="m360-card max-w-md w-full p-6 space-y-4">
            <h2 className="font-headline text-lg font-semibold">Workspace Recovery</h2>
            <p className="text-sm text-[var(--m360-text-muted)]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="px-4 py-2 rounded bg-[var(--m360-primary)] text-[var(--m360-on-primary)] text-sm font-medium"
            >
              Reload M360
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
