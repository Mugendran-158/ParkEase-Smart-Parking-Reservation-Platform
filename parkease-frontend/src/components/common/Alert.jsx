import React from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

const Alert = ({ type = 'info', message, title, onClose }) => {
  if (!message) return null;

  const config = {
    success: {
      bg: 'var(--success-bg)',
      border: '#A7F3D0',
      color: '#065F46',
      icon: <CheckCircle2 size={20} color="var(--success)" />,
    },
    error: {
      bg: 'var(--danger-bg)',
      border: '#FECACA',
      color: '#991B1B',
      icon: <XCircle size={20} color="var(--danger)" />,
    },
    warning: {
      bg: 'var(--warning-bg)',
      border: '#FDE68A',
      color: '#92400E',
      icon: <AlertCircle size={20} color="var(--warning)" />,
    },
    info: {
      bg: 'var(--info-bg)',
      border: '#BAE6FD',
      color: '#075985',
      icon: <Info size={20} color="var(--info)" />,
    },
  }[type] || {
    bg: 'var(--info-bg)',
    border: '#BAE6FD',
    color: '#075985',
    icon: <Info size={20} color="var(--info)" />,
  };

  return (
    <div
      style={{
        background: config.bg,
        border: `1px solid ${config.border}`,
        borderRadius: 'var(--radius-md)',
        padding: '0.85rem 1.15rem',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '0.75rem',
        color: config.color,
        marginBottom: '1rem',
      }}
    >
      <div style={{ marginTop: '2px', flexShrink: 0 }}>{config.icon}</div>
      <div style={{ flex: 1, fontSize: '0.9rem' }}>
        {title && <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{title}</div>}
        <div>{message}</div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1.25rem',
            lineHeight: 1,
            color: 'inherit',
            opacity: 0.7,
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default Alert;
