import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import PlatformCard from '../components/PlatformCard';
import { StatusMessage } from '../components/StatusMessage';
import { PLATFORMS } from '../config/platforms';
import { syncAllPlatforms, syncPlatform } from '../store/platformsSlice';

export default function PlatformsPage() {
  const dispatch = useDispatch();
  const { accounts, syncingAll } = useSelector((state) => state.platforms);
  const [loadingSamples, setLoadingSamples] = useState(false);
  const hasAccounts = Object.keys(accounts).length > 0;

  // Connect every platform with a well-known public profile, one request at a time
  const loadSamples = async () => {
    setLoadingSamples(true);
    for (const p of PLATFORMS) await dispatch(syncPlatform({ platformId: p.id, handle: p.sampleHandle }));
    setLoadingSamples(false);
  };

  return (
    <div className="page">
      <PageHeader
        title="Platforms"
        description="Add your username on each site. Only public profile data is read, so no passwords are needed."
      >
        {hasAccounts && (
          <button type="button" className="btn" onClick={() => dispatch(syncAllPlatforms())} disabled={syncingAll}>
            <RefreshCw size={16} className={syncingAll ? 'spin' : ''} /> {syncingAll ? 'Refreshing…' : 'Refresh all'}
          </button>
        )}
      </PageHeader>

      {!hasAccounts && (
        <StatusMessage
          title="No platforms connected yet"
          message="Enter a username below, or load well-known public profiles to see how AlgoLens works."
        >
          <button type="button" className="btn btn-sm" onClick={loadSamples} disabled={loadingSamples}>
            {loadingSamples ? 'Loading sample profiles…' : 'Use sample profiles'}
          </button>
        </StatusMessage>
      )}

      {PLATFORMS.map((p) => (
        // the key includes the handle, so the input resets if the handle changes elsewhere
        <PlatformCard key={`${p.id}-${accounts[p.id]?.handle}`} platform={p} account={accounts[p.id]} />
      ))}
    </div>
  );
}
