import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useUI } from '../hooks/useUI';

export default function Toast() {
  const { toast } = useUI();
  if (!toast) return null;

  const isError = toast.type === 'error';
  return (
    <div className={`toast${isError ? ' toast-error' : ''}`} role="status" aria-live="polite">
      {isError ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{toast.message}</span>
    </div>
  );
}
