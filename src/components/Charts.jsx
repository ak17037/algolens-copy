import React, { memo } from 'react';
import * as R from 'recharts'; // R.LineChart, R.Bar, ... (the chart library)
import { formatDate } from '../utils/format';

// Chart colours come from the CSS variables, so charts follow the light/dark theme automatically
const axis = { stroke: 'var(--ink-3)', tick: { fill: 'var(--ink-3)', fontSize: 12 }, tickLine: false };
const tooltipStyle = { background: 'var(--surface)', borderColor: 'var(--line)', borderRadius: 10, fontSize: 13 };

// Panel around every chart: title, caption and a fixed-height drawing area
export function ChartCard({ title, caption, actions, children }) {
  return (
    <figure className="chart panel">
      <figcaption>
        <h3>{title}</h3>
        {caption && <p>{caption}</p>}
      </figcaption>
      {actions}
      <div className="chart-body">{children}</div>
    </figure>
  );
}

// Rating over time. series: [{ name, color, points: [{ time, rating, label }] }] — one line per series
export const RatingChart = memo(function RatingChart({ series }) {
  return (
    <R.ResponsiveContainer width="100%" height="100%">
      <R.LineChart margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <R.CartesianGrid stroke="var(--line)" vertical={false} />
        <R.XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          allowDuplicatedCategory={false}
          tickFormatter={(t) => new Date(t).getFullYear()}
          minTickGap={24}
          {...axis}
        />
        <R.YAxis dataKey="rating" domain={['auto', 'auto']} width={44} {...axis} />
        <R.Tooltip labelFormatter={formatDate} contentStyle={tooltipStyle} />
        {series.length > 1 && <R.Legend />}
        {series.map((s) => (
          <R.Line
            key={s.name}
            data={s.points}
            dataKey="rating"
            name={s.name}
            stroke={s.color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        ))}
      </R.LineChart>
    </R.ResponsiveContainer>
  );
});

// Horizontal bars. data: [{ label, value }] for one colour, or [{ label, a, b }] with bars=[{ key, name, color }]
export const BarChartView = memo(function BarChartView({
  data,
  color,
  bars = [{ key: 'value', name: 'Count', color }]
}) {
  return (
    <R.ResponsiveContainer width="100%" height="100%">
      <R.BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, bottom: 0, left: 0 }}>
        <R.CartesianGrid stroke="var(--line)" horizontal={false} />
        <R.XAxis type="number" allowDecimals={false} {...axis} />
        <R.YAxis type="category" dataKey="label" width={96} {...axis} />
        <R.Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--surface-2)' }} />
        {bars.length > 1 && <R.Legend />}
        {bars.map((bar) => (
          <R.Bar
            key={bar.key}
            dataKey={bar.key}
            name={bar.name}
            fill={bar.color}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
        ))}
      </R.BarChart>
    </R.ResponsiveContainer>
  );
});

// Parts of a whole. data: [{ label, value, color }]
export const DonutChart = memo(function DonutChart({ data }) {
  return (
    <R.ResponsiveContainer width="100%" height="100%">
      <R.PieChart>
        <R.Pie
          data={data}
          dataKey="value"
          nameKey="label"
          innerRadius="58%"
          outerRadius="88%"
          isAnimationActive={false}
        >
          {data.map((item) => (
            <R.Cell key={item.label} fill={item.color} />
          ))}
        </R.Pie>
        <R.Tooltip contentStyle={tooltipStyle} />
        <R.Legend />
      </R.PieChart>
    </R.ResponsiveContainer>
  );
});
