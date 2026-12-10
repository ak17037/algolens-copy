import React from 'react';

// A row of headline numbers. items: [{ label, value, note }]
export default function Figures({ items }) {
  return (
    <dl className="figures">
      {items.map((item) => (
        <div className="figure" key={item.label}>
          <dt className="figure-label">{item.label}</dt>
          <dd className="figure-value">{item.value}</dd>
          {item.note && <dd className="figure-note">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
