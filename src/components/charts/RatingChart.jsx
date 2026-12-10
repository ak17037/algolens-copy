import React, { memo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useChartTheme from '../../hooks/useChartTheme';
import { formatDate } from '../../utils/format';

function RatingTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="chart-tooltip">
      <strong className="num">{point.rating}</strong>
      <span>{point.label}</span>
      <div className="muted">{formatDate(point.time)}</div>
    </div>
  );
}

// Line chart of rating after each contest. points: [{ time, rating, label }]
function RatingChart({ points, color, name = 'Rating' }) {
  const theme = useChartTheme();
  const axisProps = {
    stroke: theme.axis,
    tick: { fill: theme.axis, fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: theme.grid }
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={points} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={theme.grid} vertical={false} />
        <XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          tickFormatter={(time) => new Date(time).getFullYear()}
          minTickGap={24}
          {...axisProps}
        />
        <YAxis domain={['auto', 'auto']} width={44} {...axisProps} />
        <Tooltip content={<RatingTooltip />} cursor={{ stroke: theme.axis, strokeDasharray: '3 3' }} />
        <Line
          dataKey="rating"
          name={name}
          stroke={color}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 5, stroke: theme.surface, strokeWidth: 2 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default memo(RatingChart);
