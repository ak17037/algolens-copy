import React, { memo } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import useChartTheme from '../../hooks/useChartTheme';
import { formatDate } from '../../utils/format';

/**
 * Several rating histories on one time axis.
 * series: [{ name, color, points: [{ time, rating, label }] }]
 * Each <Line> gets its own data array, so the contests don't have to line up.
 */
function MultiRatingChart({ series }) {
  const theme = useChartTheme();
  const axisProps = {
    stroke: theme.axis,
    tick: { fill: theme.axis, fontSize: 12 },
    tickLine: false,
    axisLine: { stroke: theme.grid }
  };

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={theme.grid} vertical={false} />
        <XAxis
          dataKey="time"
          type="number"
          scale="time"
          domain={['dataMin', 'dataMax']}
          allowDuplicatedCategory={false}
          tickFormatter={(time) => new Date(time).getFullYear()}
          minTickGap={24}
          {...axisProps}
        />
        <YAxis dataKey="rating" domain={['auto', 'auto']} width={44} {...axisProps} />
        <Tooltip
          labelFormatter={(time) => formatDate(time)}
          contentStyle={{ background: theme.surface, borderColor: theme.grid, borderRadius: 10, fontSize: 13 }}
        />
        <Legend wrapperStyle={{ fontSize: 13 }} />
        {series.map((s) => (
          <Line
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
      </LineChart>
    </ResponsiveContainer>
  );
}

export default memo(MultiRatingChart);
