import React from 'react';

// A tiny line chart drawn with SVG. points = [{ rating }, ...] (only the last 30 are used)
export default function Sparkline({ points = [], color = 'currentColor', width = 120, height = 40 }) {
  const values = points.slice(-30).map((point) => point.rating);
  if (values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  // Turn each value into "x,y" inside the box (y = 0 is the top, so higher ratings get a smaller y)
  const coordinates = values
    .map((value, i) => {
      const x = (i / (values.length - 1)) * width;
      const y = height - 3 - ((value - min) / range) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <polyline
        points={coordinates}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
