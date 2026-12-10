import React, { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PageHeader } from '../components/PageHeader';
import { Loader, StatusMessage } from '../components/StatusMessage';
import FormField from '../components/FormField';
import { BarChartView, ChartCard, RatingChart } from '../components/Charts';
import useAsync from '../hooks/useAsync';
import useForm from '../hooks/useForm';
import { fetchCodeforces, fetchLeetCode } from '../services/platforms';
import { validateCompare } from '../utils/validation';
import { formatNumber } from '../utils/format';

// The two sites you can compare on. `difficulty` turns a profile into [{ label, value }] bars.
const SITES = {
  codeforces: {
    name: 'Codeforces',
    fetch: fetchCodeforces,
    difficulty: (d) => d.byDifficulty,
    example: 'tourist against jiangly'
  },
  leetcode: {
    name: 'LeetCode',
    fetch: fetchLeetCode,
    difficulty: (d) => [
      { label: 'Easy', value: d.easy },
      { label: 'Medium', value: d.medium },
      { label: 'Hard', value: d.hard }
    ],
    example: 'lee215 against votrubac'
  }
};

const METRICS = [
  ['Rating', (d) => d.rating],
  ['Highest rating', (d) => d.maxRating],
  ['Problems solved', (d) => d.solved],
  ['Contests', (d) => d.contests]
];
const COLORS = ['#4f46e5', '#f47230'];

// Driven by the URL, e.g. /compare?site=leetcode&you=lee215&friend=votrubac (so a comparison can be shared)
export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const siteId = params.get('site') === 'leetcode' ? 'leetcode' : 'codeforces';
  const site = SITES[siteId];
  const you = params.get('you') ?? '';
  const friend = params.get('friend') ?? '';
  const accounts = useSelector((state) => state.platforms.accounts);
  const { form, setForm, setErrors, field, validate } = useForm({ you: you || accounts[siteId]?.handle || '', friend });

  // Fetch both users one after the other (APIs limit requests per second)
  const loadBoth = useCallback(async () => {
    if (!you || !friend) return null;
    return [await site.fetch(you), await site.fetch(friend)];
  }, [site, you, friend]);
  const { status, data, error, reload } = useAsync(loadBoth);

  const switchSite = (id) => {
    setParams({ site: id });
    setForm({ you: accounts[id]?.handle ?? '', friend: '' }); // start with your own connected username
    setErrors({});
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (validate(validateCompare)) setParams({ site: siteId, you: form.you.trim(), friend: form.friend.trim() });
  };

  return (
    <div className="page">
      <PageHeader title="Compare with a friend" description={`Put two ${site.name} profiles side by side.`} />

      <section className="panel section" aria-label="Choose two users">
        <div className="segmented" role="group" aria-label="Platform">
          {Object.entries(SITES).map(([id, s]) => (
            <button key={id} type="button" aria-pressed={id === siteId} onClick={() => switchSite(id)}>
              {s.name}
            </button>
          ))}
        </div>
        <form className="filter-form" onSubmit={handleSubmit} noValidate>
          <FormField label="Your username" autoComplete="off" {...field('you')} />
          <FormField label="Friend's username" autoComplete="off" {...field('friend')} />
          <button type="submit" className="btn btn-primary">
            Compare
          </button>
        </form>
      </section>

      {!you || !friend ? (
        <StatusMessage
          title="Enter two usernames"
          message={`Try your handle against a friend's, or ${site.example}.`}
        />
      ) : status === 'loading' ? (
        <Loader label={`Loading ${you} and ${friend}…`} />
      ) : status === 'error' ? (
        <StatusMessage variant="error" title="Couldn't compare these users" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            Retry
          </button>
        </StatusMessage>
      ) : (
        data && (
          <>
            <section className="panel section" aria-label="Head to head">
              <h2>Head to head</h2>
              <table className="standings compare-table">
                <thead>
                  <tr>
                    <th>Metric</th>
                    {data.map((p, i) => (
                      <th key={i} className="col-num">
                        <span className="dot" style={{ background: COLORS[i] }} /> {p.handle}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map(([label, get]) => {
                    const [a, b] = data.map((p) => get(p) ?? 0);
                    return (
                      <tr key={label}>
                        <th>{label}</th>
                        <td className={`col-num${a > b ? ' is-leader' : ''}`}>{formatNumber(get(data[0]))}</td>
                        <td className={`col-num${b > a ? ' is-leader' : ''}`}>{formatNumber(get(data[1]))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>

            <div className="grid-2">
              <ChartCard title="Rating history" caption="Rating after each rated contest.">
                <RatingChart
                  series={data.map((p, i) => ({ name: p.handle, color: COLORS[i], points: p.ratingHistory }))}
                />
              </ChartCard>
              <ChartCard
                title="Solved problems by difficulty"
                caption={siteId === 'leetcode' ? 'LeetCode difficulty.' : 'Codeforces problem rating.'}
              >
                <BarChartView
                  data={site
                    .difficulty(data[0])
                    .map((row, i) => ({ label: row.label, a: row.value, b: site.difficulty(data[1])[i].value }))}
                  bars={[
                    { key: 'a', name: data[0].handle, color: COLORS[0] },
                    { key: 'b', name: data[1].handle, color: COLORS[1] }
                  ]}
                />
              </ChartCard>
            </div>
          </>
        )
      )}
    </div>
  );
}
