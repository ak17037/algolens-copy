import React from 'react';
import Figures from '../../components/Figures';
import ActivityHeatmap from '../../components/ActivityHeatmap';
import StatusMessage from '../../components/StatusMessage';
import ChartFrame from '../../components/charts/ChartFrame';
import RatingChart from '../../components/charts/RatingChart';
import BarChartView from '../../components/charts/BarChartView';
import { capitalize, formatDate, formatNumber } from '../../utils/format';

export default function CodeforcesDetails({ data, color }) {
  return (
    <>
      <Figures
        items={[
          { label: 'Rating', value: formatNumber(data.rating), note: capitalize(data.rank) },
          { label: 'Highest rating', value: formatNumber(data.maxRating) },
          { label: 'Problems solved', value: formatNumber(data.solved) },
          { label: 'Rated contests', value: formatNumber(data.contests) }
        ]}
      />

      {data.acceptedByDay ? (
        <ActivityHeatmap countsByDay={data.acceptedByDay} title="Practice activity" />
      ) : (
        <StatusMessage
          title="Refresh to see your activity"
          message="Press Refresh above to load your daily activity and streaks."
        />
      )}

      {data.ratingHistory.length > 1 ? (
        <ChartFrame
          title="Rating history"
          caption="Rating after each rated contest."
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
          message="Take part in a rated Codeforces round to start your rating chart."
        />
      )}

      <div className="grid-2">
        <ChartFrame
          title="Solved problems by difficulty"
          caption="Solved problems grouped by Codeforces problem rating."
          table={{ columns: ['Difficulty', 'Solved'], rows: data.byDifficulty.map((d) => [d.label, d.value]) }}
        >
          <BarChartView data={data.byDifficulty} color={color} direction="rows" valueName="problems" />
        </ChartFrame>
        <ChartFrame
          title="Most practised topics"
          caption="Tags on your solved problems."
          table={{ columns: ['Topic', 'Solved'], rows: data.topTags.map((d) => [d.label, d.value]) }}
        >
          <BarChartView data={data.topTags} color={color} direction="rows" valueName="problems" />
        </ChartFrame>
      </div>
    </>
  );
}
