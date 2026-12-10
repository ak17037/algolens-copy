import React from 'react';
import Figures from '../../components/Figures';
import StatusMessage from '../../components/StatusMessage';
import ChartFrame from '../../components/charts/ChartFrame';
import RatingChart from '../../components/charts/RatingChart';
import { formatDate, formatNumber } from '../../utils/format';

export default function CodeChefDetails({ data, color }) {
  return (
    <>
      <Figures
        items={[
          { label: 'Rating', value: formatNumber(data.rating), note: data.rank ?? undefined },
          { label: 'Highest rating', value: formatNumber(data.maxRating) },
          { label: 'Rated contests', value: formatNumber(data.contests) },
          {
            label: 'Global rank',
            value: data.globalRank ? `#${formatNumber(data.globalRank)}` : '—',
            note: data.country ?? undefined
          }
        ]}
      />

      {data.ratingHistory.length > 1 ? (
        <ChartFrame
          title="Rating history"
          caption="Rating after each rated CodeChef contest."
          table={{
            columns: ['Date', 'Contest', 'Rating'],
            rows: [...data.ratingHistory].reverse().map((p) => [formatDate(p.time), p.label, p.rating])
          }}
        >
          <RatingChart points={data.ratingHistory} color={color} />
        </ChartFrame>
      ) : (
        <StatusMessage
          title="No rating history yet"
          message="Take part in a rated CodeChef contest to start your rating chart."
        />
      )}
    </>
  );
}
