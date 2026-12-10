import React, { memo } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useChartTheme from '../../hooks/useChartTheme';

function BarTooltip({ active, payload, valueName }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong>{item.label}</strong>
      <span className="num">
        {item.value.toLocaleString('en')} {valueName}
      </span>
    </div>
  );
}

/**
 * Bar chart for { label, value } data.
 * direction="columns" → vertical bars, direction="rows" → horizontal bars (good for long labels).
 * Each item may carry its own `color`; otherwise `color` is used.
 */
function BarChartView({ data, color, direction = 'columns', valueName = '' }) {
  const theme = useChartTheme();
  const isRows = direction === 'rows';
  const tick = { fill: theme.axis, fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout={isRows ? 'vertical' : 'horizontal'}
        margin={{ top: 18, right: isRows ? 40 : 8, bottom: 0, left: 0 }}
        barCategoryGap="22%"
      >
        <CartesianGrid stroke={theme.grid} horizontal={!isRows} vertical={isRows} />
        {isRows ? (
          <>
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="label" width={110} tick={tick} tickLine={false} axisLine={false} />
          </>
        ) : (
          <>
            <XAxis
              dataKey="label"
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: theme.grid }}
              interval={0}
              minTickGap={0}
            />
            <YAxis width={40} tick={tick} tickLine={false} axisLine={false} allowDecimals={false} />
          </>
        )}
        <Tooltip content={<BarTooltip valueName={valueName} />} cursor={{ fill: theme.grid, opacity: 0.5 }} />
        <Bar dataKey="value" radius={isRows ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false}>
          {data.map((item) => (
            <Cell key={item.label} fill={item.color ?? color} />
          ))}
          <LabelList
            dataKey="value"
            position={isRows ? 'right' : 'top'}
            fill={theme.text}
            fontSize={12}
            formatter={(value) => value.toLocaleString('en')}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default memo(BarChartView);
