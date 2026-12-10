import React from 'react';

// Title + description at the top of a page; children are buttons on the right
export function PageHeader({ title, description, children }) {
  return (
    <header className="page-header">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="form-actions">{children}</div>}
    </header>
  );
}

// A row of headline numbers. items: [{ label, value, note }]
export function Figures({ items }) {
  return (
    <dl className="figures">
      {items.map((item) => (
        <div className="figure" key={item.label}>
          <dt>{item.label}</dt>
          <dd className="figure-value">{item.value}</dd>
          {item.note && <dd className="figure-note">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
