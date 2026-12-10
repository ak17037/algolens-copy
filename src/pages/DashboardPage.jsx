import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Figures from '../components/Figures';
import StatusMessage from '../components/StatusMessage';
import ActivityHeatmap from '../components/ActivityHeatmap';
import ChartFrame from '../components/charts/ChartFrame';
import BarChartView from '../components/charts/BarChartView';
import RatingChart from '../components/charts/RatingChart';
import { PLATFORMS } from '../config/platforms';
import { useAuth } from '../hooks/useAuth';
import useChartTheme from '../hooks/useChartTheme';
import {
  selectAccounts,
  selectConnectedAccounts,
  selectSummary,
  selectSyncingAll,
  syncAllPlatforms,
  syncPlatform
} from '../store/platformsSlice';
import { selectGoals } from '../store/goalsSlice';
import { calculateGoalProgress } from '../utils/goals';
import { formatDate, formatNumber, formatRelative } from '../utils/format';
import { getRankLabel } from '../utils/platformDisplay';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const theme = useChartTheme();
  const accounts = useSelector(selectAccounts);
  const connected = useSelector(selectConnectedAccounts);
  const summary = useSelector(selectSummary);
  const goals = useSelector(selectGoals);
  const syncingAll = useSelector(selectSyncingAll);

  const failed = PLATFORMS.filter((p) => accounts[p.id]?.status === 'error');
  const goal = calculateGoalProgress({ solved: summary.totalSolved, ...goals });

  // Chart data is derived from Redux state; useMemo avoids rebuilding it on every render
  const solvedByPlatform = useMemo(
    () =>
      connected
        .filter((a) => a.data.solved !== null)
        .map((a) => ({
          label: PLATFORMS.find((p) => p.id === a.platformId).name,
          value: a.data.solved,
          color: theme.series[a.platformId]
        })),
    [connected, theme]
  );

  const ratingPlatforms = useMemo(() => connected.filter((a) => a.data.ratingHistory?.length > 1), [connected]);
  const [chosenRatingId, setChosenRatingId] = useState(null);
  const ratingAccount = ratingPlatforms.find((a) => a.platformId === chosenRatingId) ?? ratingPlatforms[0];

  const retryFailed = () => {
    failed.forEach((platform) =>
      dispatch(syncPlatform({ platformId: platform.id, handle: accounts[platform.id].handle }))
    );
  };

  const firstName = user?.name.split(' ')[0] ?? 'there';

  if (Object.keys(accounts).length === 0) {
    return (
      <div className="page">
        <PageHeader title={`Hi, ${firstName}`} description="Your dashboard fills in once you connect a platform." />
        <StatusMessage
          title="Nothing to show yet"
          message="Connect at least one platform to see your ratings and solved problems here."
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
          <RefreshCw size={16} className={syncingAll ? 'spin' : ''} aria-hidden="true" />
          {syncingAll ? 'Refreshing…' : 'Refresh all'}
        </button>
      </PageHeader>

      {failed.length > 0 && (
        <StatusMessage
          variant="error"
          title={`${failed.map((p) => p.name).join(', ')} could not be updated`}
          message="Older data is shown where available. Open Platforms for the exact error."
        >
          <button type="button" className="btn btn-sm" onClick={retryFailed}>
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
          { label: 'Platforms connected', value: `${summary.connectedCount} / ${PLATFORMS.length}` },
          {
            label: 'Best rating',
            value: formatNumber(summary.bestRating?.rating),
            note: summary.bestRating
              ? PLATFORMS.find((p) => p.id === summary.bestRating.platformId).name
              : 'No rated contests'
          },
          { label: 'Goal progress', value: `${goal.percent}%`, note: `${formatNumber(goal.remaining)} problems to go` }
        ]}
      />

      {accounts.codeforces?.data?.acceptedByDay && (
        <ActivityHeatmap countsByDay={accounts.codeforces.data.acceptedByDay} title="Codeforces activity" />
      )}

      <section className="section panel" aria-labelledby="scoreboard-title">
        <div className="section-header">
          <h2 id="scoreboard-title">Scoreboard</h2>
          <Link to="/platforms">Manage platforms</Link>
        </div>
        <div className="table-scroll">
          <table className="standings">
            <thead>
              <tr>
                <th scope="col">Platform</th>
                <th scope="col" className="hide-sm">
                  Username
                </th>
                <th scope="col" className="col-num">
                  Rating
                </th>
                <th scope="col" className="col-num">
                  Solved
                </th>
                <th scope="col" className="col-num hide-sm">
                  Contests
                </th>
                <th scope="col" className="hide-sm">
                  Updated
                </th>
              </tr>
            </thead>
            <tbody>
              {PLATFORMS.filter((p) => accounts[p.id]).map((platform) => {
                const account = accounts[platform.id];
                const data = account.data;
                return (
                  <tr key={platform.id}>
                    <td>
                      <span className="platform-cell">
                        <span
                          className="platform-swatch"
                          style={{ background: theme.series[platform.id] }}
                          aria-hidden="true"
                        />
                        <span>
                          <Link to={`/platforms/${platform.id}`}>{platform.name}</Link>
                          <br />
                          <span className="tier">
                            {data
                              ? getRankLabel(platform.id, data)
                              : account.status === 'loading'
                                ? 'Fetching…'
                                : 'Not loaded'}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="hide-sm handle">{account.handle}</td>
                    <td className="col-num rating">{formatNumber(data?.rating)}</td>
                    <td className="col-num">{formatNumber(data?.solved)}</td>
                    <td className="col-num hide-sm">{formatNumber(data?.contests)}</td>
                    <td className="hide-sm muted">
                      {account.status === 'error' ? 'Failed' : formatRelative(account.lastSynced)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid-2">
        {solvedByPlatform.length > 0 ? (
          <ChartFrame
            title="Problems solved by platform"
            caption="Unique problems with an accepted submission."
            table={{
              columns: ['Platform', 'Solved'],
              rows: solvedByPlatform.map((d) => [d.label, formatNumber(d.value)])
            }}
          >
            <BarChartView data={solvedByPlatform} valueName="solved" />
          </ChartFrame>
        ) : (
          <StatusMessage
            title="No solved counts yet"
            message="Connect Codeforces, LeetCode or AtCoder to compare solved problems."
          />
        )}

        {ratingAccount ? (
          <ChartFrame
            title="Rating history"
            caption={`${PLATFORMS.find((p) => p.id === ratingAccount.platformId).name} rating after each rated contest.`}
            actions={
              ratingPlatforms.length > 1 && (
                <div className="segmented" role="group" aria-label="Rating history platform">
                  {ratingPlatforms.map((a) => (
                    <button
                      key={a.platformId}
                      type="button"
                      aria-pressed={a.platformId === ratingAccount.platformId}
                      onClick={() => setChosenRatingId(a.platformId)}
                    >
                      {PLATFORMS.find((p) => p.id === a.platformId).name}
                    </button>
                  ))}
                </div>
              )
            }
            table={{
              columns: ['Date', 'Contest', 'Rating'],
              rows: [...ratingAccount.data.ratingHistory].reverse().map((p) => [formatDate(p.time), p.label, p.rating])
            }}
          >
            <RatingChart points={ratingAccount.data.ratingHistory} color={theme.series[ratingAccount.platformId]} />
          </ChartFrame>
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
