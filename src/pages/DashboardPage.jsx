import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import ActivityHeatmap from '../components/ActivityHeatmap';
import Sparkline from '../components/Sparkline';
import { StatusMessage } from '../components/StatusMessage';
import { PLATFORMS, getPlatform } from '../config/platforms';
import { useAuth } from '../context/contexts';
import useFetch from '../hooks/useFetch';
import { fetchProblemset, fetchUpcomingContests } from '../services/platforms';
import { connectSampleProfiles, syncAllPlatforms, syncPlatform } from '../store/platformsSlice';
import {
  calculateGoalProgress,
  calculateStreaks,
  countSince,
  getFocusTopics,
  getSummary,
  getTargetRange,
  ratingChange,
  recommendProblems
} from '../utils/stats';
import {
  capitalize,
  formatDate,
  formatNumber,
  formatRelative,
  getGreeting,
  getRankClass,
  getRankLabel
} from '../utils/format';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { accounts, syncingAll } = useSelector((state) => state.platforms);
  const goals = useSelector((state) => state.goals);
  // useMemo: totals are only recalculated when the accounts change
  const summary = useMemo(() => getSummary(accounts), [accounts]);
  const firstName = user.name.split(' ')[0];
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  const header = (
    <header className="page-header">
      <div>
        <p className="eyebrow muted">{today}</p>
        <h1>
          {getGreeting()}, {firstName}
        </h1>
      </div>
      {summary.connectedCount > 0 && <SyncChips accounts={accounts} syncingAll={syncingAll} />}
    </header>
  );

  if (Object.keys(accounts).length === 0) {
    return (
      <div className="page">
        {header}
        <StatusMessage
          title="Nothing to show yet"
          message="Connect a platform, or try the app with well-known public profiles."
        >
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => dispatch(connectSampleProfiles())}
            disabled={syncingAll}
          >
            {syncingAll ? 'Loading sample profiles…' : 'Use sample profiles'}
          </button>
          <Link to="/platforms" className="btn btn-primary btn-sm">
            Connect a platform
          </Link>
        </StatusMessage>
      </div>
    );
  }

  const codeforces = accounts.codeforces?.data;
  const streaks = calculateStreaks(codeforces?.acceptedByDay);
  const goal = calculateGoalProgress({ solved: summary.totalSolved, ...goals });
  const contestPlatforms = PLATFORMS.filter((p) => accounts[p.id]?.data?.contests).length;
  const solvedThisYear = countSince(codeforces?.acceptedByDay, 365); // accepted in the last 365 days

  return (
    <div className="page">
      {header}

      <section className="highlights" aria-label="Highlights">
        <BestRatingCard accounts={accounts} best={summary.bestRating} />
        <NextContestCard />
      </section>

      <section className="totals" aria-label="Totals">
        <div className="total-card">
          <p className="muted">Problems solved</p>
          <strong>{formatNumber(summary.totalSolved)}</strong>
          {codeforces && <p className="good">+{formatNumber(solvedThisYear)} this year</p>}
        </div>
        <div className="total-card">
          <p className="muted">Contests played</p>
          <strong>{formatNumber(summary.totalContests)}</strong>
          <p className="muted">across {contestPlatforms} platforms</p>
        </div>
        <div className="total-card">
          <p className="muted">Active days</p>
          <strong>{formatNumber(streaks.activeDays)}</strong>
          <p className="muted">longest streak {streaks.longest} days</p>
        </div>
        <div className="total-card">
          <p className="muted">Goal: {formatNumber(goals.targetSolved)} solved</p>
          <strong>{goal.percent}%</strong>
          <div className="bar" role="progressbar" aria-valuenow={goal.percent} aria-label="Goal progress">
            <div style={{ width: `${goal.percent}%` }} />
          </div>
        </div>
      </section>

      <section className="dash-columns">
        <div className="card">
          <div className="section-header">
            <h2>Your platforms</h2>
            <Link to="/platforms">Manage</Link>
          </div>
          {PLATFORMS.filter((p) => accounts[p.id]).map((p) => (
            <PlatformRow key={p.id} platform={p} account={accounts[p.id]} />
          ))}
        </div>

        <div className="card">
          <div className="section-header">
            <h2>Activity</h2>
            <span className="muted small">{formatNumber(solvedThisYear)} accepted in the last year</span>
          </div>
          {codeforces ? (
            <>
              <ActivityHeatmap countsByDay={codeforces.acceptedByDay} compact />
              <div className="legend muted small">
                Less <span className="cell level-0" /> <span className="cell level-1" />{' '}
                <span className="cell level-2" />
                <span className="cell level-3" /> <span className="cell level-4" /> More
              </div>
              <Recommended data={codeforces} />
            </>
          ) : (
            <p className="muted">Connect Codeforces to see your daily activity and problem picks.</p>
          )}
        </div>
      </section>
    </div>
  );
}

// "4 synced · 2 min ago", one red Retry chip per failed platform, and "Refresh all"
function SyncChips({ accounts, syncingAll }) {
  const dispatch = useDispatch();
  const synced = Object.values(accounts).filter((a) => a.status === 'success');
  const lastSynced = Math.max(0, ...synced.map((a) => a.lastSynced));
  const failed = PLATFORMS.filter((p) => accounts[p.id]?.status === 'error');

  return (
    <div className="form-actions">
      <span className="chip chip-plain">
        <span className="dot" aria-hidden="true" /> {synced.length} synced · {formatRelative(lastSynced)}
      </span>
      {failed.map((p) => (
        <button
          key={p.id}
          type="button"
          className="chip-btn"
          title={accounts[p.id].error}
          onClick={() => dispatch(syncPlatform({ platformId: p.id, handle: accounts[p.id].handle }))}
        >
          {p.name} paused · Retry
        </button>
      ))}
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => dispatch(syncAllPlatforms())}
        disabled={syncingAll}
      >
        <RefreshCw size={16} className={syncingAll ? 'spin' : ''} /> {syncingAll ? 'Refreshing…' : 'Refresh all'}
      </button>
    </div>
  );
}

// Big indigo card with the highest rating across all platforms
function BestRatingCard({ accounts, best }) {
  if (!best) {
    return (
      <div className="hero-card">
        <p className="eyebrow">Best rating</p>
        <strong className="hero-number">—</strong>
        <p>Ratings appear after your first rated contest.</p>
      </div>
    );
  }
  const platform = getPlatform(best.platformId);
  const data = accounts[best.platformId].data;
  const history = data.ratingHistory || [];
  const change = ratingChange(history, data.rating, 30);

  return (
    <div className="hero-card">
      <div className="section-header">
        <div>
          <p className="eyebrow">Best rating · {platform.name}</p>
          <strong className="hero-number">{formatNumber(data.rating)}</strong>
        </div>
        <span className={`rank-pill ${getRankClass(platform.id, data)}`}>{getRankLabel(platform.id, data)}</span>
      </div>
      <Sparkline points={history} color="#c7d2fe" width={400} height={70} />
      <p className="hero-facts">
        <span>
          <b>{formatNumber(data.maxRating)}</b> peak
        </span>
        <span>
          <b>{formatNumber(data.contests)}</b> contests
        </span>
        <span>
          <b>{change >= 0 ? `+${change}` : change}</b> last 30 days
        </span>
      </p>
    </div>
  );
}

// Countdown to the next Codeforces round. The clock ticks once a minute.
function NextContestCard() {
  const { status, data, error, reload } = useFetch(fetchUpcomingContests);
  const [now, setNow] = useState(Date.now); // passing the function: React calls it once

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer); // cleanup: stop the timer when the card is removed
  }, []);

  const contest = data?.[0];
  const minutesLeft = contest ? Math.max(0, Math.floor((contest.startTime - now) / 60000)) : 0;
  const parts = [
    [Math.floor(minutesLeft / 1440), 'days'],
    [Math.floor((minutesLeft % 1440) / 60), 'hours'],
    [minutesLeft % 60, 'min']
  ];

  return (
    <div className="card">
      <p className="eyebrow muted">Next contest</p>
      {status === 'loading' && <p className="muted">Loading contests…</p>}
      {status === 'error' && (
        <StatusMessage variant="error" title="Could not load contests" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            Try again
          </button>
        </StatusMessage>
      )}
      {status === 'success' && !contest && <p className="muted">No contests are scheduled right now.</p>}
      {contest && (
        <>
          <h2 className="contest-name">{contest.name}</h2>
          <div className="countdown">
            {parts.map(([value, label]) => (
              <div key={label}>
                <b>{value}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <div className="section-header">
            <span className="muted small">
              {formatDate(contest.startTime)} ·{' '}
              {new Date(contest.startTime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <a className="btn btn-dark" href={contest.url} target="_blank" rel="noreferrer">
              Register
            </a>
          </div>
        </>
      )}
    </div>
  );
}

// One line in "Your platforms": badge, name, handle and rating in the site's rank colour
function PlatformRow({ platform, account }) {
  const { data, status, handle, error } = account;
  let value = 'Loading…';
  let note = '';
  if (data) {
    value = formatNumber(data.rating ?? data.solved ?? data.publicRepos);
    note = getRankLabel(platform.id, data);
  }
  if (status === 'error') {
    value = 'Paused';
    note = error;
  }
  return (
    <Link to={`/platforms/${platform.id}`} className="platform-row">
      <span className="platform-badge" style={{ background: platform.color }} aria-hidden="true">
        {platform.badge}
      </span>
      <span className="platform-row-name">
        <b>{platform.name}</b>
        <span className="handle muted">{handle}</span>
      </span>
      <span className="platform-row-value">
        <b className={status === 'error' ? 'bad' : data ? getRankClass(platform.id, data) : ''}>{value}</b>
        <span className="muted small">{note}</span>
      </span>
    </Link>
  );
}

// Three unsolved Codeforces problems from your weakest topics
function Recommended({ data }) {
  const { status, data: problems } = useFetch(fetchProblemset);
  if (status !== 'success')
    return <p className="muted small">{status === 'loading' ? 'Finding problems for you…' : ''}</p>;

  const topics = getFocusTopics(data.tagCounts, problems, 2);
  const { min, max } = getTargetRange(data.rating);
  const picks = topics.flatMap((t) =>
    recommendProblems(problems, { min, max, topic: t.tag, solvedIds: data.solvedIds, limit: 2 })
  );
  const unique = picks.filter((p, i) => picks.findIndex((q) => q.id === p.id) === i).slice(0, 3);

  return (
    <>
      <div className="section-header">
        <h2>Recommended for you</h2>
        <Link to="/recommend">More</Link>
      </div>
      <p className="muted small">Your weakest topics: {topics.map((t) => t.tag).join(', ')}</p>
      {unique.map((p) => (
        <a key={p.id} className="rec-row" href={p.url} target="_blank" rel="noreferrer">
          <span>
            <b>{p.name}</b>
            <span className="muted small">{p.tags.slice(0, 3).map(capitalize).join(' · ')}</span>
          </span>
          <span className="rating-pill">{p.rating}</span>
        </a>
      ))}
    </>
  );
}
