import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('GovJobBuddy ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  handleClearDataAndReload = () => {
    try {
      localStorage.removeItem('govjob_user_profile');
      localStorage.removeItem('govjob_bookmarks');
      localStorage.removeItem('govjob_auth_session');
    } catch (_) {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          backgroundColor: '#0F172A',
          color: '#F8FAFC',
          fontFamily: "'Inter', -apple-system, sans-serif"
        }}>
          <div style={{
            maxWidth: 520,
            width: '100%',
            backgroundColor: '#1E293B',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            textAlign: 'center'
          }}>
            <div style={{
              width: 56,
              height: 56,
              borderRadius: '50%',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <AlertTriangle size={32} color="#EF4444" />
            </div>

            <h1 style={{
              fontSize: '1.5rem',
              fontWeight: 700,
              margin: '0 0 8px',
              color: '#F8FAFC'
            }}>
              Something Went Wrong
            </h1>

            <p style={{
              fontSize: '0.9375rem',
              color: '#94A3B8',
              lineHeight: 1.6,
              margin: '0 0 20px'
            }}>
              GovJobBuddy encountered an unexpected error while rendering this page. Your data is safe.
            </p>

            {this.state.error && (
              <div style={{
                backgroundColor: 'rgba(15, 23, 42, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                borderRadius: '8px',
                padding: '12px',
                textAlign: 'left',
                fontSize: '0.8125rem',
                color: '#FCA5A5',
                fontFamily: 'monospace',
                marginBottom: '24px',
                overflowX: 'auto',
                maxHeight: 140
              }}>
                {this.state.error.toString()}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={this.handleReset}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#0284C7',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <RefreshCw size={16} /> Reload Page
              </button>

              <button
                onClick={this.handleClearDataAndReload}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: 'transparent',
                  color: '#94A3B8',
                  border: '1px solid #475569',
                  borderRadius: '8px',
                  padding: '10px 18px',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <Home size={16} /> Reset App State
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
