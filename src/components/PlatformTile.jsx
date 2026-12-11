import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, RefreshCw, Trash2 } from 'lucide-react';
import Sparkline from './Sparkline';
import { formatNumber, formatRelative, getRankClass, getRankLabel } from '../utils/format';

const STATUS = {
  loading: ['chip', 'Fetching…'],
  success: ['chip chip-success', 'Synced'],
  error: ['chip chip-error', 'Paused']
};

// The three small boxes on a tile. GitHub has no ratings, so it shows other numbers.
function getMiniStats(platformId, data) {
  if (platformId === 'github') {
    return [
      ['Repos', data.publicRepos],
      ['Followers', data.followers],
      ['Top language', data.languages[0]?.label]
    ];
  }
  return [
    ['Solved', data.solved],
    ['Contests', data.contests],
    ['Peak', data.maxRating]
  ];
}

// One connected platform on the Platforms page: badge, rating, small chart and actions
function PlatformTile({ platform, account, onRefresh, onRemove }) {
  const { handle, status, data, error, lastSynced } = account;
  const [chipClass, chipText] = STATUS[status];

  return (
    <article className="tile" aria-label={platform.name}>
      <div className="tile-head">
        <span className="platform-badge" style={{ background: platform.color }} aria-hidden="true">
          {platform.badge}
        </span>
        <div className="tile-title">
          <h2>{platform.name}</h2>
          <a className="handle muted" href={platform.url + handle} target="_blank" rel="noreferrer">
            @{handle}
          </a>
        </div>
        <span className={chipClass}>{chipText}</span>
      </div>

      {data && (
        <>
          <div className="tile-rating">
            <div>
              <strong className={`big-number ${getRankClass(platform.id, data)}`}>
                {formatNumber(data.rating ?? data.solved ?? data.publicRepos)}
              </strong>
              <span className={`small ${getRankClass(platform.id, data)}`}>{getRankLabel(platform.id, data)}</span>
            </div>
            <Sparkline points={data.ratingHistory} color={platform.color} />
          </div>
          <dl className="mini-stats">
            {getMiniStats(platform.id, data).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{typeof value === 'number' ? formatNumber(value) : (value ?? '—')}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {status === 'error' && <p className="tile-error">{error}</p>}
      {status === 'loading' && !data && <p className="muted">Fetching the latest numbers…</p>}

      <div className="tile-foot">
        <span className="muted small">
          {status === 'error' ? 'Not updated' : `Updated ${formatRelative(lastSynced)}`}
        </span>
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onRefresh(platform.id, handle)}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
            {status === 'error' ? 'Retry' : 'Refresh'}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-quiet btn-danger"
            onClick={() => onRemove(platform.id)}
            aria-label={`Remove ${platform.name}`}
          >
            <Trash2 size={14} />
          </button>
          {data && (
            <Link to={`/platforms/${platform.id}`} className="btn btn-sm btn-soft">
              Details
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

// memo: a tile only re-renders when its own platform's data changes
export default memo(PlatformTile);
