import React, { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Loader2, RefreshCw, Trash2 } from 'lucide-react';
import FormField from './FormField';
import { StatusMessage } from './StatusMessage';
import { removePlatform, syncPlatform } from '../store/platformsSlice';
import { validateHandle } from '../utils/validation';
import { formatNumber, formatRelative, getRankLabel } from '../utils/format';

const CHIPS = {
  loading: ['', 'Fetching…'],
  success: ['chip-success', 'Connected'],
  error: ['chip-error', 'Needs attention']
};

// One platform on the Platforms page: username form, status and actions
function PlatformCard({ platform, account }) {
  const dispatch = useDispatch();
  const [handle, setHandle] = useState(account?.handle ?? '');
  const [error, setError] = useState('');
  const [chipClass, chipText] = CHIPS[account?.status] ?? ['', 'Not connected'];
  const isLoading = account?.status === 'loading';
  const data = account?.data;
  const sync = (name) => dispatch(syncPlatform({ platformId: platform.id, handle: name }));

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = validateHandle(handle);
    setError(message);
    if (!message) sync(handle);
  };

  return (
    <section className="panel platform-item" style={{ borderTopColor: platform.color }} aria-label={platform.name}>
      <div className="section-header">
        <h2>{platform.name}</h2>
        <span className={`chip ${chipClass}`}>{chipText}</span>
      </div>

      <form className="handle-form" onSubmit={handleSubmit} noValidate>
        <FormField
          label={`${platform.name} username`}
          placeholder={`e.g. ${platform.sampleHandle}`}
          value={handle}
          error={error}
          autoComplete="off"
          onChange={(e) => {
            setHandle(e.target.value);
            setError('');
          }}
        />
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={isLoading}>
            {isLoading ? <Loader2 size={16} className="spin" /> : <RefreshCw size={16} />}
            {isLoading ? 'Fetching…' : account ? 'Refresh' : 'Connect'}
          </button>
          {account && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => dispatch(removePlatform(platform.id))}
              disabled={isLoading}
            >
              <Trash2 size={16} /> Remove
            </button>
          )}
        </div>
      </form>

      {account?.status === 'error' && (
        <StatusMessage variant="error" title={`Couldn't load ${platform.name} data`} message={account.error}>
          <button type="button" className="btn btn-sm" onClick={() => sync(account.handle)}>
            Retry
          </button>
        </StatusMessage>
      )}

      {data && (
        <div className="platform-meta">
          <span>
            Rating <strong>{formatNumber(data.rating)}</strong>
          </span>
          <span>
            Solved <strong>{formatNumber(data.solved)}</strong>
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
