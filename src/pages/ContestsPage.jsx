import React, { useEffect, useMemo, useState } from 'react';
import { CalendarClock, ExternalLink, RefreshCw } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Loader, StatusMessage } from '../components/StatusMessage';
import useAsync from '../hooks/useAsync';
import { fetchUpcomingContests } from '../services/platforms';
import { CONTEST_TYPES, filterContests } from '../utils/stats';
import { formatCountdown, formatDuration } from '../utils/format';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit'
});

export default function ContestsPage() {
  const { status, data, error, reload } = useAsync(fetchUpcomingContests);
  const [type, setType] = useState('all');
  const [now, setNow] = useState(Date.now);

  // Re-render every 30 seconds so the countdowns stay current; the cleanup stops the timer
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const contests = useMemo(() => filterContests(data ?? [], type), [data, type]);

  return (
    <div className="page">
      <PageHeader
        title="Upcoming contests"
        description="Codeforces rounds you can register for, with a live countdown."
      >
        <button type="button" className="btn" onClick={reload} disabled={status === 'loading'}>
          <RefreshCw size={16} className={status === 'loading' ? 'spin' : ''} /> Refresh
        </button>
      </PageHeader>

      <div className="segmented" role="group" aria-label="Contest type">
        {CONTEST_TYPES.map((t) => (
          <button key={t.id} type="button" aria-pressed={type === t.id} onClick={() => setType(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {status === 'loading' && <Loader label="Loading contests…" />}
      {status === 'error' && (
        <StatusMessage variant="error" title="Couldn't load contests" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            Retry
          </button>
        </StatusMessage>
      )}
      {status === 'success' && contests.length === 0 && (
        <StatusMessage title="No upcoming contests" message="No contests of this type are scheduled yet." />
      )}
      {status === 'success' && contests.length > 0 && (
        <ul className="contest-list">
          {contests.map((c) => (
            <li key={c.id} className="panel contest-item">
              <div className="contest-when">
                <strong>{formatCountdown(c.startTime - now)}</strong>
                <span className="muted">to start</span>
              </div>
              <div>
                <h2>{c.name}</h2>
                <p className="muted">
                  <CalendarClock size={14} className="inline" /> {dateFormat.format(c.startTime)} ·{' '}
                  {formatDuration(c.durationMinutes)}
                </p>
              </div>
              <a className="btn btn-sm" href={c.url} target="_blank" rel="noreferrer">
                <ExternalLink size={14} /> Register
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
