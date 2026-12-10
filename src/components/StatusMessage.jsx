import React, { memo } from 'react';
import { AlertCircle, Inbox } from 'lucide-react';

/**
 * Empty or error state.
 * variant="error" → red alert, usually with a Retry action
 * variant="empty" → neutral message that invites the next step
 * `children` can hold any action (a button or a link).
 */
function StatusMessage({ variant = 'empty', title, message, children }) {
  const isError = variant === 'error';
  const Icon = isError ? AlertCircle : Inbox;

  return (
    <div className={`status-message status-message--${variant}`} role={isError ? 'alert' : 'status'}>
      <Icon size={20} className="status-message-icon" aria-hidden="true" />
      <div className="status-message-body">
        <strong>{title}</strong>
        {message && <p>{message}</p>}
      </div>
      {children}
    </div>
  );
}

export default memo(StatusMessage);
