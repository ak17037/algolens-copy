import React, { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Loader2, RefreshCw, Trash2 } from 'lucide-react';
import FormField from './FormField';
import StatusMessage from './StatusMessage';
import { removePlatform, syncPlatform } from '../store/platformsSlice';
import { validateHandle } from '../utils/validation';
import { formatNumber, formatRelative } from '../utils/format';
import { getRankLabel } from '../utils/platformDisplay';
import useChartTheme from '../hooks/useChartTheme';

function StatusChip({ status }) {
  if (status === 'loading') return <span className="chip">Fetching…</span>;
  if (status === 'success') return <span className="chip chip-success">Connected</span>;
  if (status === 'error') return <span className="chip chip-error">Needs attention</span>;
  return <span className="chip">Not connected</span>;
}

// One platform on the Platforms page: username form + status + actions
function PlatformCard({ platform, account }) {
  const dispatch = useDispatch();
  const { series } = useChartTheme();
  const [handle, setHandle] = useState(account?.handle ?? '');
  const [error, setError] = useState('');

  const status = account?.status ?? 'idle';
  const isLoading = status === 'loading';
  const data = account?.data;

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = validateHandle(handle);
    setError(message);
    if (!message) dispatch(syncPlatform({ platformId: platform.id, handle }));
  };

  const retry = () => dispatch(syncPlatform({ platformId: platform.id, handle: account.handle }));

  return (
    <section
      className="panel platform-item"
      style={{ '--swatch': series[platform.id] }}
      aria-labelledby={`${platform.id}-title`}
    >
      <div className="platform-item-header">
        <h2 id={`${platform.id}-title`}>{platform.name}</h2>
        <StatusChip status={status} />
      </div>

      <form className="handle-form" onSubmit={handleSubmit} noValidate>
        <FormField
          label={`${platform.name} username`}
          placeholder={`${platform.name} username, e.g. ${platform.sampleHandle}`}
          value={handle}
          onChange={(event) => {
            setHandle(event.target.value);
            setError('');
          }}
          error={error}
          autoComplete="off"
          spellCheck="false"
        />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? (
              <Loader2 size={16} className="spin" aria-hidden="true" />
            ) : (
              <RefreshCw size={16} aria-hidden="true" />
            )}
            {isLoading ? 'Fetching…' : account ? 'Refresh' : 'Connect'}
          </button>
          {account && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => dispatch(removePlatform(platform.id))}
              disabled={isLoading}
            >
              <Trash2 size={16} aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </form>

      {status === 'error' && (
        <StatusMessage variant="error" title={`Couldn't load ${platform.name} data`} message={account.error}>
          <button type="button" className="btn btn-sm" onClick={retry}>
            Retry
          </button>
        </StatusMessage>
      )}

      {data && (
        <div className="platform-meta">
          <span>
            Rating <strong className="num">{formatNumber(data.rating)}</strong>
          </span>
          <span>
            Solved <strong className="num">{formatNumber(data.solved)}</strong>
          </span>
          <span>{getRankLabel(platform.id, data)}</span>
          <span className="muted">Updated {formatRelative(account.lastSynced)}</span>
          <Link to={`/platforms/${platform.id}`}>View details</Link>
        </div>
      )}

      <p className="field-hint">Source: {platform.source}</p>
    </section>
  );
}

export default memo(PlatformCard);
