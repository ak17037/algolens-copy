import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { Figures, PageHeader } from '../components/PageHeader';
import { Loader, StatusMessage } from '../components/StatusMessage';
import ActivityHeatmap from '../components/ActivityHeatmap';
import { BarChartView, ChartCard, DonutChart, RatingChart } from '../components/Charts';
import { DIFFICULTY_COLORS, getPlatform } from '../config/platforms';
import { syncPlatform } from '../store/platformsSlice';
import { capitalize, formatNumber, formatRelative } from '../utils/format';

// The headline numbers for each platform (each site returns different data)
const FIGURES = {
  codeforces: (d) => [
    ['Rating', d.rating, capitalize(d.rank)],
    ['Highest rating', d.maxRating],
    ['Problems solved', d.solved],
    ['Rated contests', d.contests]
  ],
  leetcode: (d) => [
    ['Problems solved', d.solved],
    ['Contest rating', d.rating, d.rank],
    ['Highest contest rating', d.maxRating],
    ['Contests', d.contests]
  ],
  atcoder: (d) => [
    ['Problems solved', d.solved],
    ['Rank by problems solved', d.acceptedRank],
    ['Rated points', d.ratedPoints]
  ],
  codechef: (d) => [
    ['Rating', d.rating, d.rank],
    ['Highest rating', d.maxRating],
    ['Rated contests', d.contests],
    ['Global rank', d.globalRank]
  ],
  github: (d) => [
    ['Public repositories', d.publicRepos],
    ['Followers', d.followers],
    ['Main language', d.languages[0]?.label]
  ]
};

// Bar charts shown when the platform's data has that field: [field, title, caption]
const BAR_CHARTS = [
  ['byDifficulty', 'Solved problems by difficulty', 'Grouped by Codeforces problem rating.'],
  ['topTags', 'Most practised topics', 'Tags on your solved problems.'],
  ['monthlyAccepted', 'Accepted submissions per month', 'Last 12 months.'],
  ['languages', 'Repositories by language', 'Your 100 most recently updated repositories.']
];

// Dynamic route: /platforms/:platformId
export default function PlatformDetailPage() {
  const { platformId } = useParams();
  const dispatch = useDispatch();
  const platform = getPlatform(platformId);
  const account = useSelector((state) => state.platforms.accounts[platformId]);

  if (!platform || !account) {
    return (
      <div className="page">
        <PageHeader title={platform?.name ?? 'Platform not found'} />
        <StatusMessage
          title={platform ? `${platform.name} isn't connected` : `AlgoLens doesn't support "${platformId}"`}
          message="Add your username on the Platforms page."
        >
          <Link to="/platforms" className="btn btn-primary btn-sm">
            Go to Platforms
          </Link>
        </StatusMessage>
      </div>
    );
  }

  const { status, data, error, handle } = account;
  const refresh = () => dispatch(syncPlatform({ platformId, handle }));
  const color = platform.color;

  return (
    <div className="page">
      <PageHeader
        title={platform.name}
        description={`Username ${handle}, updated ${formatRelative(account.lastSynced)}`}
      >
        <button type="button" className="btn" onClick={refresh} disabled={status === 'loading'}>
          <RefreshCw size={16} className={status === 'loading' ? 'spin' : ''} /> Refresh
        </button>
        <a className="btn" href={platform.url + handle} target="_blank" rel="noreferrer">
          <ExternalLink size={16} /> Open profile
        </a>
      </PageHeader>

      {status === 'error' && (
        <StatusMessage variant="error" title={`Couldn't load ${platform.name} data`} message={error}>
          <button type="button" className="btn btn-sm" onClick={refresh}>
            Retry
          </button>
        </StatusMessage>
      )}
      {status === 'loading' && !data && <Loader label={`Fetching ${platform.name} data…`} />}

      {data && (
        <>
          <Figures
            items={FIGURES[platformId](data).map(([label, value, note]) => ({
              label,
              value: typeof value === 'number' ? formatNumber(value) : (value ?? '—'),
              note
            }))}
          />

          {data.acceptedByDay && <ActivityHeatmap countsByDay={data.acceptedByDay} title="Practice activity" />}

          <div className="grid-2">
            {data.ratingHistory?.length > 1 && (
              <ChartCard title="Rating history" caption="Rating after each rated contest.">
                <RatingChart series={[{ name: platform.name, color, points: data.ratingHistory }]} />
              </ChartCard>
            )}
            {platformId === 'leetcode' && (
              <ChartCard
                title="Solved problems by difficulty"
                caption={`${formatNumber(data.solved)} problems in total.`}
              >
                <DonutChart
                  data={['Easy', 'Medium', 'Hard'].map((label) => ({
                    label,
                    value: data[label.toLowerCase()],
                    color: DIFFICULTY_COLORS[label]
                  }))}
                />
              </ChartCard>
            )}
            {BAR_CHARTS.filter(([key]) => data[key]).map(([key, title, caption]) => (
              <ChartCard key={key} title={title} caption={caption}>
                <BarChartView data={data[key]} color={color} />
              </ChartCard>
            ))}
          </div>

          {data.repos && (
            <section className="panel section" aria-label="Repositories">
              <h3>Most starred repositories</h3>
              <ul className="simple-list">
                {[...data.repos]
                  .sort((a, b) => b.stars - a.stars)
                  .slice(0, 8)
                  .map((repo) => (
                    <li key={repo.name}>
                      <a href={repo.url} target="_blank" rel="noreferrer">
                        {repo.name}
                      </a>
                      <span className="muted">
                        {repo.language} · ★ {formatNumber(repo.stars)}
                      </span>
                    </li>
                  ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
