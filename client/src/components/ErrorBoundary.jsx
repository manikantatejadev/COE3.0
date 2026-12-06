import { Component } from 'react';
import Button from './ui/Button.jsx';
import { Icon } from '../lib/icons.jsx';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Keep the failure visible in the console for debugging without breaking the app shell.
    console.error('Page error:', error, info);
  }

  reset() {
    this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center">
          <span className="icon-tile h-14 w-14 bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
            <Icon name="TriangleAlert" size={24} />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-ink-900 dark:text-white">Something went wrong</h2>
            <p className="mt-1 max-w-md text-sm text-ink-500 dark:text-ink-400">
              This page hit an unexpected error. Try again, or move to another section — the rest of the app keeps working.
            </p>
            {this.state.error?.message && (
              <p className="mx-auto mt-2 max-w-md truncate rounded-lg bg-ink-100/70 px-3 py-1.5 font-mono text-[11px] text-ink-500 dark:bg-white/5 dark:text-ink-400">
                {this.state.error.message}
              </p>
            )}
          </div>
          <Button onClick={this.reset}>
            <Icon name="RefreshCw" size={15} /> Try again
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
