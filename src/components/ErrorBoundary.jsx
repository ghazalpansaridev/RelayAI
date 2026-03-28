import { Component } from 'react';
import PropTypes from 'prop-types';
import { logException } from '../lib/analytics';

/**
 * Catches React render errors and shows a fallback UI; logs to Firebase Analytics.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    logException(error, { componentStack: errorInfo?.componentStack });
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8"
          role="alert"
        >
          <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
          <p className="text-gray-400 text-center max-w-md mb-6">
            RelayAI hit an unexpected error. You can try reloading the page.
          </p>
          <button
            type="button"
            className="bg-red-600 px-6 py-3 rounded-full font-bold uppercase tracking-widest"
            onClick={this.handleReload}
          >
            Reload app
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
