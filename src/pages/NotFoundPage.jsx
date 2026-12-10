import React from 'react';
import { Link } from 'react-router-dom';
import Brand from '../components/Brand';

export default function NotFoundPage() {
  return (
    <div className="auth-page">
      <Brand />
      <main className="auth-card panel">
        <h1>Page not found</h1>
        <p className="muted">
          This address doesn’t match any page in AlgoLens. Check the link or go back to your dashboard.
        </p>
        <div className="form-actions">
          <Link to="/dashboard" className="btn btn-primary">
            Go to dashboard
          </Link>
          <Link to="/" className="btn">
            Home page
          </Link>
        </div>
      </main>
    </div>
  );
}
