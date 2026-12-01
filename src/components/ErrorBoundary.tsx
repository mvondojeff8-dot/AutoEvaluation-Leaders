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
        <div className="min-h-screen bg-[#FBF9F5] px-6 py-16 text-[#1C1917]">
          <div className="mx-auto max-w-lg rounded-lg border border-[#E6E0D4] bg-white p-8">
            <h1 className="font-serif text-2xl font-medium text-[#1C1917]">
              Une erreur est survenue
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
              L'application a rencontré un problème lors de l'opération demandée. Vous pouvez recharger la page pour continuer.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-md bg-[#1E3A8A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#172D6B] cursor-pointer"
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
