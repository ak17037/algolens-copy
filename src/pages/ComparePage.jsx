import React, { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ArrowLeftRight } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';
import FormField from '../components/FormField';
import StatusMessage from '../components/StatusMessage';
import ChartFrame from '../components/charts/ChartFrame';
import MultiRatingChart from '../components/charts/MultiRatingChart';
import GroupedBarChart from '../components/charts/GroupedBarChart';
import useAsync from '../hooks/useAsync';
import useChartTheme from '../hooks/useChartTheme';
import { fetchCodeforces } from '../services/platforms/codeforces';
import { selectAccount } from '../store/platformsSlice';
import { hasErrors, validateCompare } from '../utils/validation';
import { capitalize, formatNumber } from '../utils/format';

const selectCodeforces = selectAccount('codeforces');

// Rows of the comparison table: label + how to read the value
const METRICS = [
  { label: 'Rating', get: (d) => d.rating },
  { label: 'Highest rating', get: (d) => d.maxRating },
  { label: 'Problems solved', get: (d) => d.solved },
  { label: 'Rated contests', get: (d) => d.contests }
];

// Dynamic page driven by the URL: /compare?you=tourist&friend=jiangly
export default function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const myCodeforces = useSelector(selectCodeforces);
  const { series } = useChartTheme();

  const you = searchParams.get('you') ?? '';
  const friend = searchParams.get('friend') ?? '';

  const [form, setForm] = useState({ you: you || myCodeforces?.handle || '', friend });
  const [errors, setErrors] = useState({});

  // Fetch both profiles one after the other (Codeforces limits requests per second)
  const loadBoth = useCallback(async () => {
    if (!you || !friend) return null;
    const first = await fetchCodeforces(you);
    const second = await fetchCodeforces(friend);
    return [first, second];
  }, [you, friend]);
  const { status, data, error, reload } = useAsync(loadBoth, [loadBoth]);

  const colors = [series.codeforces, series.leetcode];

  const difficultyData = useMemo(() => {
    if (!data) return [];
    return data[0].byDifficulty.map((range, i) => ({
      label: range.label,
      a: range.value,
      b: data[1].byDifficulty[i].value
    }));
  }, [data]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateCompare(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;
    setSearchParams({ you: form.you.trim(), friend: form.friend.trim() });
  };

  const swap = () => setForm((prev) => ({ you: prev.friend, friend: prev.you }));

  return (
    <div className="page">
      <PageHeader title="Compare with a friend" description="Put two Codeforces profiles side by side." />

      <section className="panel section" aria-labelledby="compare-form-title">
        <h2 id="compare-form-title">Choose two users</h2>
        <form className="filter-form" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Your username"
            name="you"
            value={form.you}
            onChange={handleChange}
            error={errors.you}
            autoComplete="off"
          />
          <FormField
            label="Friend's username"
            name="friend"
            value={form.friend}
            onChange={handleChange}
            error={errors.friend}
            autoComplete="off"
          />
          <div className="form-actions">
            <button type="button" className="btn" onClick={swap} aria-label="Swap usernames">
              <ArrowLeftRight size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Compare
            </button>
          </div>
        </form>
      </section>

      {!you || !friend ? (
        <StatusMessage
          title="Enter two usernames"
          message="Try your handle against a friend's, or tourist against jiangly."
        />
      ) : status === 'loading' ? (
        <PageLoader label={`Loading ${you} and ${friend}…`} />
      ) : status === 'error' ? (
        <StatusMessage variant="error" title="Couldn't compare these users" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            Retry
          </button>
        </StatusMessage>
      ) : (
        data && (
          <>
            <section className="panel section" aria-labelledby="compare-table-title">
              <h2 id="compare-table-title">Head to head</h2>
              <div className="table-scroll">
                <table className="standings compare-table">
                  <thead>
                    <tr>
                      <th scope="col">Metric</th>
                      {data.map((profile, i) => (
                        <th scope="col" className="col-num" key={profile.handle}>
                          <span
                            className="sync-dot"
                            style={{ background: colors[i], display: 'inline-block' }}
                            aria-hidden="true"
                          />{' '}
                          {profile.handle}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Rank</th>
                      {data.map((profile) => (
                        <td className="col-num" key={profile.handle}>
                          {capitalize(profile.rank)}
                        </td>
                      ))}
                    </tr>
                    {METRICS.map((metric) => {
                      const [a, b] = data.map((profile) => metric.get(profile) ?? 0);
                      return (
                        <tr key={metric.label}>
                          <th scope="row">{metric.label}</th>
                          <td className={`col-num${a > b ? ' is-leader' : ''}`}>{formatNumber(metric.get(data[0]))}</td>
                          <td className={`col-num${b > a ? ' is-leader' : ''}`}>{formatNumber(metric.get(data[1]))}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="grid-2">
              <ChartFrame title="Rating history" caption="Rating after each rated contest.">
                <MultiRatingChart
                  series={data.map((profile, i) => ({
                    name: profile.handle,
                    color: colors[i],
                    points: profile.ratingHistory
                  }))}
                />
              </ChartFrame>
              <ChartFrame
                title="Solved problems by difficulty"
                caption="Codeforces problem rating of each solved problem."
                table={{
                  columns: ['Difficulty', data[0].handle, data[1].handle],
                  rows: difficultyData.map((d) => [d.label, d.a, d.b])
                }}
              >
                <GroupedBarChart
                  data={difficultyData}
                  bars={[
                    { key: 'a', name: data[0].handle, color: colors[0] },
                    { key: 'b', name: data[1].handle, color: colors[1] }
                  ]}
                />
              </ChartFrame>
            </div>
          </>
        )
      )}
    </div>
  );
}
