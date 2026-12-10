import React, { useMemo, useState } from 'react';
import { Star } from 'lucide-react';
import Figures from '../../components/Figures';
import StatusMessage from '../../components/StatusMessage';
import ChartFrame from '../../components/charts/ChartFrame';
import BarChartView from '../../components/charts/BarChartView';
import { formatDate, formatNumber } from '../../utils/format';

export default function GitHubDetails({ data, color }) {
  const [search, setSearch] = useState('');

  // Filtering 100 repositories on every keystroke is cheap, but useMemo skips it entirely
  // when the component re-renders for another reason
  const visibleRepos = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return data.repos;
    return data.repos.filter(
      (repo) => repo.name.toLowerCase().includes(query) || repo.language.toLowerCase().includes(query)
    );
  }, [data.repos, search]);

  const mostStarred = useMemo(
    () => data.repos.reduce((best, repo) => (!best || repo.stars > best.stars ? repo : best), null),
    [data.repos]
  );

  return (
    <>
      <Figures
        items={[
          { label: 'Public repositories', value: formatNumber(data.publicRepos) },
          { label: 'Followers', value: formatNumber(data.followers) },
          { label: 'Main language', value: data.languages[0]?.label ?? '—' },
          { label: 'Most starred', value: formatNumber(mostStarred?.stars), note: mostStarred?.name }
        ]}
      />

      <div className="grid-2">
        <ChartFrame
          title="Repositories by language"
          caption="Primary language of your 100 most recently updated repositories."
          table={{ columns: ['Language', 'Repositories'], rows: data.languages.map((l) => [l.label, l.value]) }}
        >
          <BarChartView data={data.languages} color={color} direction="rows" valueName="repositories" />
        </ChartFrame>

        <section className="panel section" aria-labelledby="repos-title">
          <div className="section-header">
            <h3 id="repos-title">Repositories</h3>
            <span className="muted">
              {visibleRepos.length} of {data.repos.length}
            </span>
          </div>
          <div className="field">
            <label htmlFor="repo-search">Search by name or language</label>
            <input id="repo-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          {visibleRepos.length === 0 ? (
            <StatusMessage
              title="No repositories match"
              message={`Nothing matches “${search}”. Try another name or language.`}
            >
              <button type="button" className="btn btn-sm" onClick={() => setSearch('')}>
                Clear search
              </button>
            </StatusMessage>
          ) : (
            <ul className="repo-list chart-data-scroll" style={{ maxHeight: 360 }}>
              {visibleRepos.map((repo) => (
                <li key={repo.name}>
                  <a href={repo.url} target="_blank" rel="noreferrer">
                    {repo.name}
                  </a>
                  {repo.description && <span>{repo.description}</span>}
                  <span className="repo-meta">
                    <span>{repo.language}</span>
                    <span>
                      <Star size={12} aria-hidden="true" style={{ display: 'inline' }} /> {formatNumber(repo.stars)}
                    </span>
                    <span>Updated {formatDate(repo.updatedAt)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
