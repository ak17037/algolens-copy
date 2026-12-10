import React from 'react';
import { Link } from 'react-router-dom';

// Logo: gradient "AL" tile + "AlgoLens" + small tagline
export default function Brand({ to = '/', tagline = 'CP Intelligence' }) {
  return (
    <Link to={to} className="brand" aria-label="AlgoLens home">
      <span className="brand-mark" aria-hidden="true">
        AL
      </span>
      <span className="brand-text">
        <span className="brand-name">
          Algo<span>Lens</span>
        </span>
        {tagline && <span className="brand-tagline">{tagline}</span>}
      </span>
    </Link>
  );
}
