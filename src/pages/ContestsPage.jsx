import React, { useMemo, useState } from 'react';
import { CalendarClock, ExternalLink, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';
import StatusMessage from '../components/StatusMessage';
import useAsync from '../hooks/useAsync';
import useNow from '../hooks/useNow';
import { fetchUpcomingContests } from '../services/codeforcesPublic';
import { CONTEST_TYPES, filterContests, formatCountdown, formatDuration } from '../utils/contests';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit'
});

export default function ContestsPage() {
  const { status, data: contests, error, reload } = useAsync(fetchUpcomingContests);
  const [type, setType] = useState('all');
  const now = useNow(30000); // re-render every 30 s so countdowns stay current

  const visible = useMemo(() => filterContests(contests ?? [], type), [contests, type]);

  return (
    <div className="page">
      <PageHeader
        title="Upcoming contests"
        description="Codeforces rounds you can register for, with a live countdown."
      >
        <button type="button" className="btn" onClick={reload} disabled={status === 'loading'}>
          <RefreshCw size={16} className={status === 'loading' ? 'spin' : ''} aria-hidden="true" />
          Refresh
        </button>
      </PageHeader>

      <div className="segmented" role="group" aria-label="Contest type">
        {CONTEST_TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setType(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {status === 'loading' && <PageLoader label="Loading contests…" />}

      {status === 'error' && (
        <StatusMessage variant="error" title="Couldn't load contests" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            Retry
          </button>
        </StatusMessage>
      )}

      {status === 'success' && visible.length === 0 && (
        <StatusMessage
          title="No upcoming contests"
          message={
            type === 'all'
              ? 'Codeforces has not announced new rounds yet.'
              : 'No contests of this type are scheduled yet.'
          }
        >
          {type !== 'all' && (
            <button type="button" className="btn btn-sm" onClick={() => setType('all')}>
              Show all
            </button>
          )}
        </StatusMessage>
      )}

      {status === 'success' && visible.length > 0 && (
        <ul className="contest-list">
          {visible.map((contest) => {
            const startsIn = contest.startTime - now;
            return (
              <li key={contest.id} className="panel contest-item">
                <div className="contest-when">
                  <span className="contest-countdown num">{formatCountdown(startsIn)}</span>
                  <span className="muted">to start</span>
                </div>
                <div className="contest-info">
                  <h2>{contest.name}</h2>
                  <p className="contest-meta">
                    <CalendarClock size={14} aria-hidden="true" />
                    {dateFormat.format(contest.startTime)} · {formatDuration(contest.durationMinutes)}
                  </p>
                </div>
                <a className="btn btn-sm" href={contest.url} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} aria-hidden="true" />
                  Register
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
