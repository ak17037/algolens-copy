import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { PageHeader } from '../components/PageHeader';
import { Loader, StatusMessage } from '../components/StatusMessage';
import FormField, { SelectField } from '../components/FormField';
import useFetch from '../hooks/useFetch';
import useForm from '../hooks/useForm';
import { fetchProblemset } from '../services/platforms';
import { getFocusTopics, getTargetRange, recommendProblems } from '../utils/stats';
import { validateRatingRange } from '../utils/validation';
import { formatNumber } from '../utils/format';

export default function RecommendPage() {
  const profile = useSelector((state) => state.platforms.accounts.codeforces?.data);
  const { status, data: problems, error, reload } = useFetch(fetchProblemset);
  const defaults = getTargetRange(profile?.rating);
  const { form, setForm, field, validate } = useForm({
    min: String(defaults.min),
    max: String(defaults.max),
    topic: 'any'
  });
  const [filters, setFilters] = useState({ ...defaults, topic: 'any' }); // the filters actually applied

  const topics = useMemo(
    () => [...new Set((problems ?? []).flatMap((p) => p.tags))].filter((t) => t !== '*special').sort(),
    [problems]
  );
  const focusTopics = useMemo(
    () => (profile && problems ? getFocusTopics(profile.tagCounts, problems) : []),
    [profile, problems]
  );
  const suggestions = useMemo(
    () => (problems ? recommendProblems(problems, { ...filters, solvedIds: profile?.solvedIds }) : []),
    [problems, filters, profile]
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    if (validate(validateRatingRange)) setFilters({ min: Number(form.min), max: Number(form.max), topic: form.topic });
  };

  const chooseTopic = (topic) => {
    setForm((prev) => ({ ...prev, topic }));
    setFilters((prev) => ({ ...prev, topic }));
  };

  return (
    <div className="page">
      <PageHeader
        title="Problem recommender"
        description="Unsolved Codeforces problems at the right level for you, most-solved first."
      />

      {!profile && (
        <StatusMessage
          title="Connect Codeforces for personal suggestions"
          message="Without it, suggestions use a 1200 rating and may include problems you've solved."
        >
          <Link to="/platforms" className="btn btn-sm">
            Connect Codeforces
          </Link>
        </StatusMessage>
      )}

      <section className="panel section" aria-label="Filters">
        <form className="filter-form" onSubmit={handleSubmit} noValidate>
          <FormField label="Lowest rating" type="number" step="100" {...field('min')} />
          <FormField label="Highest rating" type="number" step="100" {...field('max')} />
          <SelectField label="Topic" options={[['any', 'Any topic'], ...topics]} {...field('topic')} />
          <button type="submit" className="btn btn-primary">
            Suggest problems
          </button>
        </form>
        {focusTopics.length > 0 && (
          <div className="form-actions">
            <span className="eyebrow">Your weakest common topics:</span>
            {focusTopics.map(({ tag, solved }) => (
              <button
                key={tag}
                type="button"
                className="btn btn-sm"
                aria-pressed={filters.topic === tag}
                onClick={() => chooseTopic(tag)}
              >
                {tag} ({solved} solved)
              </button>
            ))}
          </div>
        )}
      </section>

      {status === 'loading' && <Loader label="Loading the Codeforces problem set…" />}
      {status === 'error' && (
        <StatusMessage variant="error" title="Couldn't load problems" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            Retry
          </button>
        </StatusMessage>
      )}
      {status === 'success' && suggestions.length === 0 && (
        <StatusMessage title="No problems match" message="Widen the rating range or choose another topic." />
      )}
      {suggestions.length > 0 && (
        <section className="panel section" aria-label="Suggested problems">
          <h2>Suggested problems</h2>
          <div className="table-scroll">
            <table className="standings">
              <thead>
                <tr>
                  <th>Problem</th>
                  <th className="hide-sm">Topics</th>
                  <th className="col-num">Rating</th>
                  <th className="col-num hide-sm">Solved by</th>
                </tr>
              </thead>
              <tbody>
                {suggestions.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <a href={p.url} target="_blank" rel="noreferrer">
                        {p.name}
                      </a>{' '}
                      <span className="muted handle">{p.id}</span>
                    </td>
                    <td className="hide-sm muted">{p.tags.slice(0, 3).join(', ')}</td>
                    <td className="col-num rating">{p.rating}</td>
                    <td className="col-num hide-sm">{formatNumber(p.solvedCount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
