import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useUI } from '../context/contexts';

// Short success message at the bottom of the screen (see showToast in UIContext)
export default function Toast() {
  const { toast } = useUI();
  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={18} aria-hidden="true" />
      {toast}
    </div>
  );
}
