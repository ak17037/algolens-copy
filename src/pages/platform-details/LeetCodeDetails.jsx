import React, { useMemo } from 'react';
import Figures from '../../components/Figures';
import StatusMessage from '../../components/StatusMessage';
import ChartFrame from '../../components/charts/ChartFrame';
import RatingChart from '../../components/charts/RatingChart';
import DonutChart from '../../components/charts/DonutChart';
import useChartTheme from '../../hooks/useChartTheme';
import { formatDate, formatNumber } from '../../utils/format';

export default function LeetCodeDetails({ data, color }) {
  const { difficulty } = useChartTheme();

  const split = useMemo(
    () => [
      { label: 'Easy', value: data.easy, color: difficulty.easy },
      { label: 'Medium', value: data.medium, color: difficulty.medium },
      { label: 'Hard', value: data.hard, color: difficulty.hard }
    ],
    [data, difficulty]
  );

  return (
    <>
      <Figures
        items={[
          { label: 'Problems solved', value: formatNumber(data.solved) },
          { label: 'Contest rating', value: formatNumber(data.rating), note: data.rank ?? undefined },
          { label: 'Highest contest rating', value: formatNumber(data.maxRating) },
          { label: 'Contests', value: formatNumber(data.contests) }
        ]}
      />

      <div className="grid-2">
        <ChartFrame
          title="Solved problems by difficulty"
          caption={`${formatNumber(data.solved)} problems in total.`}
          legend={split.map((s) => ({ label: s.label, color: s.color, value: formatNumber(s.value) }))}
          table={{ columns: ['Difficulty', 'Solved'], rows: split.map((s) => [s.label, s.value]) }}
        >
          <DonutChart data={split} />
        </ChartFrame>

        {data.ratingHistory.length > 1 ? (
          <ChartFrame
            title="Contest rating history"
            caption="Rating after each contest you took part in."
            table={{
              columns: ['Date', 'Contest', 'Rating'],
              rows: [...data.ratingHistory].reverse().map((p) => [formatDate(p.time), p.label, p.rating])
            }}
          >
            <RatingChart points={data.ratingHistory} color={color} />
          </ChartFrame>
        ) : (
          <StatusMessage
            title="No contest history yet"
            message="Join a LeetCode weekly contest to start your rating chart."
          />
        )}
      </div>
    </>
  );
}
