import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PlatformCard from '../components/PlatformCard';
import StatusMessage from '../components/StatusMessage';
import { PLATFORMS } from '../config/platforms';
import { selectAccounts, selectSyncingAll, syncAllPlatforms, syncPlatform } from '../store/platformsSlice';

export default function PlatformsPage() {
  const dispatch = useDispatch();
  const accounts = useSelector(selectAccounts);
  const syncingAll = useSelector(selectSyncingAll);
  const [fillingSamples, setFillingSamples] = useState(false);

  const hasAccounts = Object.keys(accounts).length > 0;

  // Connect every platform with a well-known public profile, one request at a time
  const loadSampleProfiles = async () => {
    setFillingSamples(true);
    for (const platform of PLATFORMS) {
      await dispatch(syncPlatform({ platformId: platform.id, handle: platform.sampleHandle }));
    }
    setFillingSamples(false);
  };

  return (
    <div className="page">
      <PageHeader
        title="Platforms"
        description="Add your username on each site. AlgoLens only reads public profile data, so no passwords are needed."
      >
        {hasAccounts && (
          <button type="button" className="btn" onClick={() => dispatch(syncAllPlatforms())} disabled={syncingAll}>
            <RefreshCw size={16} className={syncingAll ? 'spin' : ''} aria-hidden="true" />
            {syncingAll ? 'Refreshing…' : 'Refresh all'}
          </button>
        )}
      </PageHeader>

      {!hasAccounts && (
        <StatusMessage
          title="No platforms connected yet"
          message="Enter a username below, or load well-known public profiles to see how AlgoLens works."
        >
          <button type="button" className="btn btn-sm" onClick={loadSampleProfiles} disabled={fillingSamples}>
            {fillingSamples ? 'Loading sample profiles…' : 'Use sample profiles'}
          </button>
        </StatusMessage>
      )}

      <div className="platform-list">
        {PLATFORMS.map((platform) => (
          // key includes the saved handle so the input resets when the handle changes elsewhere
          <PlatformCard
            key={`${platform.id}-${accounts[platform.id]?.handle ?? ''}`}
            platform={platform}
            account={accounts[platform.id]}
          />
        ))}
      </div>
    </div>
  );
}
