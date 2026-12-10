import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ExternalLink, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';
import StatusMessage from '../components/StatusMessage';
import { getPlatform } from '../config/platforms';
import useChartTheme from '../hooks/useChartTheme';
import { syncPlatform } from '../store/platformsSlice';
import { formatRelative } from '../utils/format';
import CodeforcesDetails from './platform-details/CodeforcesDetails';
import LeetCodeDetails from './platform-details/LeetCodeDetails';
import AtCoderDetails from './platform-details/AtCoderDetails';
import CodeChefDetails from './platform-details/CodeChefDetails';
import GitHubDetails from './platform-details/GitHubDetails';

// Each platform has different data, so each gets its own details component
const DETAIL_VIEWS = {
  codeforces: CodeforcesDetails,
  leetcode: LeetCodeDetails,
  atcoder: AtCoderDetails,
  codechef: CodeChefDetails,
  github: GitHubDetails
};

// Dynamic route: /platforms/:platformId
export default function PlatformDetailPage() {
  const { platformId } = useParams();
  const dispatch = useDispatch();
  const { series } = useChartTheme();
  const platform = getPlatform(platformId);
  const account = useSelector((state) => state.platforms.accounts[platformId]);

  if (!platform) {
    return (
      <div className="page">
        <PageHeader title="Platform not found" />
        <StatusMessage
          title={`AlgoLens doesn't support “${platformId}”`}
          message="Pick one of the supported platforms."
        >
          <Link to="/platforms" className="btn btn-sm">
            See platforms
          </Link>
        </StatusMessage>
      </div>
    );
  }

  if (!account) {
    return (
      <div className="page">
        <PageHeader title={platform.name} />
        <StatusMessage
          title={`${platform.name} isn't connected`}
          message="Add your username to see your stats and charts here."
        >
          <Link to="/platforms" className="btn btn-primary btn-sm">
            Connect {platform.name}
          </Link>
        </StatusMessage>
      </div>
    );
  }

  const { status, data, error, handle } = account;
  const refresh = () => dispatch(syncPlatform({ platformId, handle }));
  const DetailView = DETAIL_VIEWS[platformId];

  return (
    <div className="page">
      <PageHeader
        title={platform.name}
        description={
          <>
            Username <span className="handle">{handle}</span>, updated {formatRelative(account.lastSynced)}
          </>
        }
      >
        <button type="button" className="btn" onClick={refresh} disabled={status === 'loading'}>
          <RefreshCw size={16} className={status === 'loading' ? 'spin' : ''} aria-hidden="true" />
          {status === 'loading' ? 'Refreshing…' : 'Refresh'}
        </button>
        <a className="btn" href={platform.profileUrl(handle)} target="_blank" rel="noreferrer">
          <ExternalLink size={16} aria-hidden="true" />
          Open profile
        </a>
      </PageHeader>

      {status === 'error' && (
        <StatusMessage
          variant="error"
          title={`Couldn't load ${platform.name} data`}
          message={data ? `${error} Showing the last data that loaded.` : error}
        >
          <button type="button" className="btn btn-sm" onClick={refresh}>
            Retry
          </button>
        </StatusMessage>
      )}

      {status === 'loading' && !data && <PageLoader label={`Fetching ${platform.name} data…`} />}

      {data && <DetailView data={data} color={series[platformId]} />}
    </div>
  );
}
