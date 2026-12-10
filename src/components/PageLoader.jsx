import React from 'react';
import { Loader2 } from 'lucide-react';

// Shown by <Suspense> while a page's code is downloading
export default function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="page-loader" role="status">
      <Loader2 size={24} className="spin" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
