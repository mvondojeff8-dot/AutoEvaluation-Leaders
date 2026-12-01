import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAFC] px-6 py-16 text-[#0F172A]">
          <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="font-display text-2xl font-bold text-[#0F294A]">
              Une erreur est survenue
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              L'application a rencontré un problème lors de l'opération demandée. Vous pouvez recharger la page pour continuer.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-md bg-[#0F294A] px-5 py-2.5 font-display text-sm font-semibold text-white hover:bg-[#173A66] cursor-pointer transition-colors"
            >
              Recharger l'application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
