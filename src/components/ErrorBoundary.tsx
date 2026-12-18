import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    let friendly = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed?.error) friendly = parsed.error;
    } catch {
      // Plain error message
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: unknown): void {
    console.error('UI ErrorBoundary caught:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="p-6 m-4 rounded-2xl bg-[#131722] border-2 border-rose-500/60 text-slate-100 max-w-lg mx-auto space-y-3">
          <h2 className="text-sm font-extrabold font-pixel text-rose-300">
            {this.props.fallbackTitle ?? 'Something went wrong'}
          </h2>
          <p className="text-xs text-slate-300 break-words">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="px-3 py-1.5 rounded-lg bg-[#B9D86A] text-[#0B0E14] text-xs font-extrabold"
          >
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
