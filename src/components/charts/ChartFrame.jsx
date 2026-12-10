import React from 'react';

/**
 * Wraps every chart: title + caption, optional legend, the chart itself,
 * and a collapsible data table so the numbers are readable without the chart.
 */
export default function ChartFrame({ title, caption, actions, legend, table, children }) {
  return (
    <figure className="chart panel">
      <figcaption>
        <h3>{title}</h3>
        {caption && <p>{caption}</p>}
      </figcaption>

      {actions}

      {legend && legend.length > 1 && (
        <ul className="chart-legend">
          {legend.map((item) => (
            <li key={item.label}>
              <span className="legend-swatch" style={{ background: item.color }} aria-hidden="true" />
              {item.label}
              {item.value !== undefined && <strong className="num">{item.value}</strong>}
            </li>
          ))}
        </ul>
      )}

      <div className="chart-body">{children}</div>

      {table && table.rows.length > 0 && (
        <details className="chart-data">
          <summary>Show data table</summary>
          <div className="chart-data-scroll">
            <table>
              <thead>
                <tr>
                  {table.columns.map((column) => (
                    <th key={column}>{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}
