import React, { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, RefreshCw } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import PlatformTile from '../components/PlatformTile';
import { StatusMessage } from '../components/StatusMessage';
import { PLATFORMS } from '../config/platforms';
import { useUI } from '../context/contexts';
import { connectSampleProfiles, removePlatform, syncAllPlatforms, syncPlatform } from '../store/platformsSlice';
import { formatNumber, formatRelative } from '../utils/format';
import { validateHandle } from '../utils/validation';

export default function PlatformsPage() {
  const dispatch = useDispatch();
  const { showToast } = useUI();
  const { accounts, syncingAll } = useSelector((state) => state.platforms);
  const connected = PLATFORMS.filter((p) => accounts[p.id]);
  const available = PLATFORMS.filter((p) => !accounts[p.id]);
  const siteRef = useRef(null); // "Add account" moves the keyboard focus to the connect form

  // useCallback: the same function every render, so the memoized tiles don't re-render for nothing
  const refresh = useCallback((platformId, handle) => dispatch(syncPlatform({ platformId, handle })), [dispatch]);
  const remove = useCallback(
    (platformId) => {
      dispatch(removePlatform(platformId));
      showToast('Platform removed');
    },
    [dispatch, showToast]
  );

  return (
    <div className="page">
      <PageHeader
        title="Platforms"
        description={`${connected.length} of ${PLATFORMS.length} connected · only public profile data is read`}
      >
        {available.length > 0 && (
          <button type="button" className="btn" onClick={() => siteRef.current?.focus()}>
            <Plus size={16} /> Add account
          </button>
        )}
        {connected.length > 0 && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => dispatch(syncAllPlatforms())}
            disabled={syncingAll}
          >
            <RefreshCw size={16} className={syncingAll ? 'spin' : ''} /> {syncingAll ? 'Refreshing…' : 'Refresh all'}
          </button>
        )}
      </PageHeader>

      {connected.length === 0 && (
        <StatusMessage
          title="No platforms connected yet"
          message="Add a username below, or load well-known public profiles."
        >
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => dispatch(connectSampleProfiles())}
            disabled={syncingAll}
          >
            {syncingAll ? 'Loading sample profiles…' : 'Use sample profiles'}
          </button>
        </StatusMessage>
      )}

      <div className="tile-grid">
        {connected.map((p) => (
          <PlatformTile key={p.id} platform={p} account={accounts[p.id]} onRefresh={refresh} onRemove={remove} />
        ))}
        {available.length > 0 && <ConnectForm platforms={available} siteRef={siteRef} />}
      </div>

      {connected.length > 0 && <GlanceTable platforms={connected} accounts={accounts} />}
    </div>
  );
}

// Dashed tile with a controlled form: pick a site, type a username, connect
function ConnectForm({ platforms, siteRef }) {
  const dispatch = useDispatch();
  const [site, setSite] = useState(platforms[0].id);
  const [handle, setHandle] = useState('');
  const [error, setError] = useState('');
  // If the chosen site was just connected, fall back to the first one still free
  const platformId = platforms.some((p) => p.id === site) ? site : platforms[0].id;
  const platform = PLATFORMS.find((p) => p.id === platformId);

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = validateHandle(handle);
    setError(message);
    if (message) return;
    dispatch(syncPlatform({ platformId, handle }));
    setHandle('');
  };

  return (
    <form className="tile tile-add" onSubmit={handleSubmit} noValidate aria-label="Connect another account">
      <h2>Connect another account</h2>
      <p className="muted small">Only your public username is needed.</p>
      <div className="field">
        <label htmlFor="connect-site">Site</label>
        <select id="connect-site" ref={siteRef} value={platformId} onChange={(e) => setSite(e.target.value)}>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="connect-handle">Username</label>
        <input
          id="connect-handle"
          value={handle}
          placeholder={`e.g. ${platform.sampleHandle}`}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby="connect-msg"
          onChange={(e) => {
            setHandle(e.target.value);
            setError('');
          }}
        />
        <span id="connect-msg" className={error ? 'field-error' : 'field-hint'}>
          {error || `Data from: ${platform.source}`}
        </span>
      </div>
      <button type="submit" className="btn btn-primary">
        Connect
      </button>
    </form>
  );
}

// Table comparing every connected platform side by side
function GlanceTable({ platforms, accounts }) {
  return (
    <section className="panel section" aria-labelledby="glance-title">
      <h2 id="glance-title">At a glance</h2>
      <div className="table-scroll">
        <table className="standings">
          <thead>
            <tr>
              <th>Platform</th>
              <th className="col-num">Rating</th>
              <th className="col-num">Peak</th>
              <th className="col-num">Solved</th>
              <th className="col-num">Contests</th>
              <th className="hide-sm">Synced</th>
            </tr>
          </thead>
          <tbody>
            {platforms.map((p) => {
              const { data, status, lastSynced } = accounts[p.id];
              return (
                <tr key={p.id}>
                  <td>
                    <span className="dot" style={{ background: p.color }} />{' '}
                    <Link to={`/platforms/${p.id}`}>{p.name}</Link>
                  </td>
                  <td className="col-num">{formatNumber(data?.rating)}</td>
                  <td className="col-num">{formatNumber(data?.maxRating)}</td>
                  <td className="col-num">{formatNumber(data?.solved)}</td>
                  <td className="col-num">{formatNumber(data?.contests)}</td>
                  <td className="hide-sm muted">{status === 'error' ? 'Failed' : formatRelative(lastSynced)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
