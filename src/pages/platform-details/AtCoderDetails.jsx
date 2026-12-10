import React from 'react';
import Figures from '../../components/Figures';
import ChartFrame from '../../components/charts/ChartFrame';
import BarChartView from '../../components/charts/BarChartView';
import { formatNumber } from '../../utils/format';

export default function AtCoderDetails({ data, color }) {
  const totalThisYear = data.monthlyAccepted.reduce((sum, m) => sum + m.value, 0);

  return (
    <>
      <Figures
        items={[
          { label: 'Problems solved', value: formatNumber(data.solved) },
          { label: 'Rank by problems solved', value: `#${formatNumber(data.acceptedRank)}` },
          { label: 'Rated points', value: formatNumber(data.ratedPoints) },
          {
            label: 'Accepted in the last year',
            value: formatNumber(totalThisYear),
            note: 'Up to 500 recent submissions'
          }
        ]}
      />

      <ChartFrame
        title="Accepted submissions per month"
        caption="Last 12 months. AtCoder ratings aren't available from this API."
        table={{ columns: ['Month', 'Accepted'], rows: data.monthlyAccepted.map((m) => [m.label, m.value]) }}
      >
        <BarChartView data={data.monthlyAccepted} color={color} valueName="accepted" />
      </ChartFrame>
    </>
  );
}
