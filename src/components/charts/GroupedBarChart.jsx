import React, { memo } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useChartTheme from '../../hooks/useChartTheme';

/**
 * Bars side by side for each label.
 * data: [{ label, [key]: number, ... }], bars: [{ key, name, color }]
 */
function GroupedBarChart({ data, bars }) {
  const theme = useChartTheme();
  const tick = { fill: theme.axis, fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, bottom: 0, left: 0 }} barGap={2}>
        <CartesianGrid stroke={theme.grid} horizontal={false} />
        <XAxis type="number" tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="label" width={84} tick={tick} tickLine={false} axisLine={false} />
        <Tooltip
          cursor={{ fill: theme.grid, opacity: 0.5 }}
          contentStyle={{ background: theme.surface, borderColor: theme.grid, borderRadius: 10, fontSize: 13 }}
        />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        {bars.map((bar) => (
          <Bar
            key={bar.key}
            dataKey={bar.key}
            name={bar.name}
            fill={bar.color}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

export default memo(GroupedBarChart);
