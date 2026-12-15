import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    let readable = 'An unexpected error occurred while loading the library archive.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.error === 'string') {
        readable = `Library repository access error (${parsed.operationType || 'read'}): ${parsed.error}`;
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Library ErrorBoundary caught error:', error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917] flex items-center justify-center px-6">
          <div className="max-w-lg w-full bg-white border border-stone-200 rounded-lg p-8">
            <div className="flex items-center gap-3 text-amber-800 mb-4">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-xl font-semibold text-stone-900">Archive Request Interrupted</h2>
            </div>
            <p className="text-sm text-stone-600 leading-relaxed mb-6">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Library Workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
