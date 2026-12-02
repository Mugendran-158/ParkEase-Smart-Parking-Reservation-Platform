import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import { Toaster } from 'react-hot-toast';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          borderRadius: '10px',
          fontFamily: 'Plus Jakarta Sans, sans-serif',
          fontSize: '0.875rem',
          fontWeight: 600,
          boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
        },
        success: {
          style: { background: '#ECFDF5', color: '#065F46', border: '1px solid #6EE7B7' },
          iconTheme: { primary: '#10B981', secondary: '#fff' },
        },
        error: {
          style: { background: '#FEF2F2', color: '#991B1B', border: '1px solid #FCA5A5' },
          iconTheme: { primary: '#EF4444', secondary: '#fff' },
        },
        loading: {
          style: { background: '#EFF6FF', color: '#1E40AF', border: '1px solid #93C5FD' },
        },
      }}
    />
  </React.StrictMode>
);
