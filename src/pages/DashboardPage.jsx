import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import { Figures, PageHeader } from '../components/PageHeader';
import { StatusMessage } from '../components/StatusMessage';
import ActivityHeatmap from '../components/ActivityHeatmap';
import { BarChartView, ChartCard, RatingChart } from '../components/Charts';
import { PLATFORMS, getPlatform } from '../config/platforms';
import { useAuth } from '../context/contexts';
import { selectSummary, syncAllPlatforms, syncPlatform } from '../store/platformsSlice';
import { calculateGoalProgress } from '../utils/stats';
import { formatNumber, formatRelative, getRankLabel } from '../utils/format';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { accounts, syncingAll } = useSelector((state) => state.platforms);
  const goals = useSelector((state) => state.goals);
  const summary = useSelector(selectSummary);
  const [ratingId, setRatingId] = useState(null);

  // Chart data is derived from Redux state; useMemo avoids rebuilding it on every render
  const connected = useMemo(() => PLATFORMS.filter((p) => accounts[p.id]?.data), [accounts]);
  const solvedData = connected
    .filter((p) => accounts[p.id].data.solved !== null)
    .map((p) => ({ label: p.name, value: accounts[p.id].data.solved }));
  const rated = connected.filter((p) => accounts[p.id].data.ratingHistory?.length > 1);
  const ratingPlatform = rated.find((p) => p.id === ratingId) ?? rated[0];
  const failed = PLATFORMS.filter((p) => accounts[p.id]?.status === 'error');
  const goal = calculateGoalProgress({ solved: summary.totalSolved, ...goals });
  const firstName = user.name.split(' ')[0];

  if (Object.keys(accounts).length === 0) {
    return (
      <div className="page">
        <PageHeader title={`Hi, ${firstName}`} description="Your dashboard fills in once you connect a platform." />
        <StatusMessage
          title="Nothing to show yet"
          message="Connect at least one platform to see your ratings and solved problems."
        >
          <Link to="/platforms" className="btn btn-primary btn-sm">
            Connect a platform
          </Link>
        </StatusMessage>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader title={`Hi, ${firstName}`} description="Your progress across every connected platform.">
        <button type="button" className="btn" onClick={() => dispatch(syncAllPlatforms())} disabled={syncingAll}>
          <RefreshCw size={16} className={syncingAll ? 'spin' : ''} /> {syncingAll ? 'Refreshing…' : 'Refresh all'}
        </button>
      </PageHeader>

      {failed.length > 0 && (
        <StatusMessage
          variant="error"
          title={`${failed.map((p) => p.name).join(', ')} could not be updated`}
          message="Older data is shown where available. Open Platforms for the exact error."
        >
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              failed.forEach((p) => dispatch(syncPlatform({ platformId: p.id, handle: accounts[p.id].handle })))
            }
          >
            Retry
          </button>
        </StatusMessage>
      )}

      <Figures
        items={[
          {
            label: 'Problems solved',
            value: formatNumber(summary.totalSolved),
            note: 'Codeforces, LeetCode and AtCoder'
          },
          { label: 'Platforms connected', value: `${summary.connectedCount} / 5` },
          {
            label: 'Best rating',
            value: formatNumber(summary.bestRating?.rating),
            note: getPlatform(summary.bestRating?.platformId)?.name ?? 'No rated contests'
          },
          { label: 'Goal progress', value: `${goal.percent}%`, note: `${formatNumber(goal.remaining)} problems to go` }
        ]}
      />

      {accounts.codeforces?.data?.acceptedByDay && (
        <ActivityHeatmap countsByDay={accounts.codeforces.data.acceptedByDay} title="Codeforces activity" />
      )}

      <section className="panel section" aria-labelledby="scoreboard-title">
        <div className="section-header">
          <h2 id="scoreboard-title">Scoreboard</h2>
          <Link to="/platforms">Manage platforms</Link>
        </div>
        <div className="table-scroll">
          <table className="standings">
            <thead>
              <tr>
                <th>Platform</th>
                <th className="hide-sm">Username</th>
                <th className="col-num">Rating</th>
                <th className="col-num">Solved</th>
                <th className="hide-sm">Updated</th>
              </tr>
            </thead>
            <tbody>
              {PLATFORMS.filter((p) => accounts[p.id]).map((p) => {
                const { data, status, handle, lastSynced } = accounts[p.id];
                return (
                  <tr key={p.id}>
                    <td>
                      <span className="dot" style={{ background: p.color }} />{' '}
                      <Link to={`/platforms/${p.id}`}>{p.name}</Link>
                      <div className="muted small">
                        {data ? getRankLabel(p.id, data) : status === 'loading' ? 'Fetching…' : 'Not loaded'}
                      </div>
                    </td>
                    <td className="hide-sm handle">{handle}</td>
                    <td className="col-num rating">{formatNumber(data?.rating)}</td>
                    <td className="col-num">{formatNumber(data?.solved)}</td>
                    <td className="hide-sm muted">{status === 'error' ? 'Failed' : formatRelative(lastSynced)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid-2">
        <ChartCard title="Problems solved by platform" caption="Unique problems with an accepted submission.">
          <BarChartView data={solvedData} color="#4f46e5" />
        </ChartCard>
        {ratingPlatform ? (
          <ChartCard
            title="Rating history"
            caption={`${ratingPlatform.name} rating after each rated contest.`}
            actions={
              rated.length > 1 && (
                <div className="segmented" role="group" aria-label="Rating history platform">
                  {rated.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={p.id === ratingPlatform.id}
                      onClick={() => setRatingId(p.id)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              )
            }
          >
            <RatingChart
              series={[
                {
                  name: ratingPlatform.name,
                  color: ratingPlatform.color,
                  points: accounts[ratingPlatform.id].data.ratingHistory
                }
              ]}
            />
          </ChartCard>
        ) : (
          <StatusMessage
            title="No rating history yet"
            message="Rating charts appear after a few rated contests on Codeforces, LeetCode or CodeChef."
          />
        )}
      </div>
    </div>
  );
}
