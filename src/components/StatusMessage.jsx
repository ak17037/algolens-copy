import React from 'react';
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';

// Empty state (variant="empty") or error state (variant="error"). children = an action button or link.
export function StatusMessage({ variant = 'empty', title, message, children }) {
  const Icon = variant === 'error' ? AlertCircle : Inbox;
  return (
    <div className={`status-message ${variant}`} role={variant === 'error' ? 'alert' : 'status'}>
      <Icon size={20} aria-hidden="true" />
      <div className="status-message-body">
        <strong>{title}</strong>
        {message && <p>{message}</p>}
      </div>
      {children}
    </div>
  );
}

// Loading state (also the <Suspense> fallback while a page's code downloads)
export function Loader({ label = 'Loading…' }) {
  return (
    <div className="page-loader" role="status">
      <Loader2 size={24} className="spin" aria-hidden="true" />
      {label}
    </div>
  );
}
