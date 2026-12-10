import React, { memo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import useChartTheme from '../../hooks/useChartTheme';

function SliceTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong>{item.label}</strong>
      <span className="num">{item.value.toLocaleString('en')}</span>
    </div>
  );
}

// Donut for parts of a whole. data: [{ label, value, color }]
function DonutChart({ data }) {
  const theme = useChartTheme();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="label"
          innerRadius="58%"
          outerRadius="88%"
          stroke={theme.surface}
          strokeWidth={2}
          isAnimationActive={false}
        >
          {data.map((item) => (
            <Cell key={item.label} fill={item.color} />
          ))}
        </Pie>
        <Tooltip content={<SliceTooltip />} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export default memo(DonutChart);
