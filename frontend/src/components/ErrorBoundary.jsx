import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from './ui/Button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 text-slate-900">
          <div className="glass-card max-w-md w-full rounded-3xl p-8 text-center space-y-5 bg-white">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 border border-rose-200 text-rose-600">
              <AlertTriangle className="h-7 w-7" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900">
                Something went wrong
              </h1>
              <p className="mt-2 text-sm text-slate-600">{this.state.errorMessage}</p>
            </div>
            <Button onClick={this.handleReload} className="w-full">
              <RotateCcw className="h-4 w-4" />
              Return to EVENTRA Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
