import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Decifra UI ErrorBoundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh bg-[#0E0D0B] text-[#EDE6D6] px-6 py-12 flex items-center justify-center">
          <div className="max-w-md w-full bg-[#161411] border border-[#2B2822] rounded-[6px] p-6">
            <h1 className="font-serif text-[1.75rem] leading-[1.2] text-[#EDE6D6]">
              Ocorreu um imprevisto
            </h1>
            <p className="mt-3 text-[16px] leading-[1.55] text-[#9A927F]">
              Os teus documentos continuam guardados na tua conta. Recarrega a página para continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 min-h-[48px] px-5 py-2.5 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[16px] font-medium active:scale-[0.97] transition-transform duration-150 cursor-pointer"
            >
              Recarregar página
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
