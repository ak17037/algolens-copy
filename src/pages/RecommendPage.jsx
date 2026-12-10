import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ExternalLink, RefreshCw } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import PageLoader from '../components/PageLoader';
import FormField from '../components/FormField';
import StatusMessage from '../components/StatusMessage';
import useAsync from '../hooks/useAsync';
import { fetchProblemset } from '../services/codeforcesPublic';
import { selectAccount } from '../store/platformsSlice';
import { getFocusTopics, getTargetRange, recommendProblems } from '../utils/recommend';
import { hasErrors, validateRatingRange } from '../utils/validation';
import { formatNumber } from '../utils/format';

const selectCodeforces = selectAccount('codeforces');

export default function RecommendPage() {
  const codeforces = useSelector(selectCodeforces);
  const profile = codeforces?.data ?? null;
  const { status, data: problems, error, reload } = useAsync(fetchProblemset);

  const defaults = getTargetRange(profile?.rating);
  const [form, setForm] = useState({ min: String(defaults.min), max: String(defaults.max), topic: 'any' });
  const [filters, setFilters] = useState({ min: defaults.min, max: defaults.max, topic: 'any' });
  const [errors, setErrors] = useState({});

  // All topics in the problem set, for the dropdown
  const topics = useMemo(
    () => [...new Set((problems ?? []).flatMap((p) => p.tags))].filter((t) => t !== '*special').sort(),
    [problems]
  );

  const focusTopics = useMemo(
    () => (profile && problems ? getFocusTopics(profile.tagCounts, problems) : []),
    [profile, problems]
  );

  const suggestions = useMemo(
    () => (problems ? recommendProblems(problems, { ...filters, solvedIds: profile?.solvedIds ?? [] }) : []),
    [problems, filters, profile]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateRatingRange(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;
    setFilters({ min: Number(form.min), max: Number(form.max), topic: form.topic });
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
          message="Without it, suggestions use a 1200 rating and can include problems you've already solved."
        >
          <Link to="/platforms" className="btn btn-sm">
            Connect Codeforces
          </Link>
        </StatusMessage>
      )}
      {profile && !profile.solvedIds && (
        <StatusMessage
          title="Refresh Codeforces once"
          message="Your saved Codeforces data is from an older version. Refresh it so solved problems can be skipped."
        />
      )}

      <section className="panel section" aria-labelledby="filters-title">
        <h2 id="filters-title">Filters</h2>
        {profile?.rating && (
          <p className="muted">
            Your rating is <strong className="num">{formatNumber(profile.rating)}</strong>, so the default range is{' '}
            {defaults.min}–{defaults.max}.
          </p>
        )}
        <form className="filter-form" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Lowest rating"
            name="min"
            type="number"
            step="100"
            value={form.min}
            onChange={handleChange}
            error={errors.min}
          />
          <FormField
            label="Highest rating"
            name="max"
            type="number"
            step="100"
            value={form.max}
            onChange={handleChange}
            error={errors.max}
          />
          <div className="field">
            <label htmlFor="topic">Topic</label>
            <select id="topic" name="topic" value={form.topic} onChange={handleChange}>
              <option value="any">Any topic</option>
              {topics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Suggest problems
            </button>
          </div>
        </form>

        {focusTopics.length > 0 && (
          <div className="focus-topics">
            <span className="eyebrow">Your weakest common topics</span>
            <div className="form-actions">
              {focusTopics.map(({ tag, solved }) => (
                <button
                  key={tag}
                  type="button"
                  className="btn btn-sm"
                  aria-pressed={filters.topic === tag}
                  onClick={() => chooseTopic(tag)}
                >
                  {tag} <span className="muted">({solved} solved)</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {status === 'loading' && <PageLoader label="Loading the Codeforces problem set…" />}

      {status === 'error' && (
        <StatusMessage variant="error" title="Couldn't load problems" message={error}>
          <button type="button" className="btn btn-sm" onClick={reload}>
            <RefreshCw size={14} aria-hidden="true" />
            Retry
          </button>
        </StatusMessage>
      )}

      {status === 'success' && suggestions.length === 0 && (
        <StatusMessage title="No problems match" message="Widen the rating range or choose another topic." />
      )}

      {status === 'success' && suggestions.length > 0 && (
        <section className="panel section" aria-labelledby="suggestions-title">
          <div className="section-header">
            <h2 id="suggestions-title">Suggested problems</h2>
            <span className="muted">
              {filters.min}–{filters.max}
              {filters.topic !== 'any' && ` · ${filters.topic}`}
            </span>
          </div>
          <div className="table-scroll">
            <table className="standings">
              <thead>
                <tr>
                  <th scope="col">Problem</th>
                  <th scope="col" className="hide-sm">
                    Topics
                  </th>
                  <th scope="col" className="col-num">
                    Rating
                  </th>
                  <th scope="col" className="col-num hide-sm">
                    Solved by
                  </th>
                </tr>
              </thead>
              <tbody>
                {suggestions.map((problem) => (
                  <tr key={problem.id}>
                    <td>
                      <a href={problem.url} target="_blank" rel="noreferrer">
                        {problem.name}
                      </a>
                      <br />
                      <span className="handle muted">{problem.id}</span>
                    </td>
                    <td className="hide-sm muted">{problem.tags.slice(0, 3).join(', ')}</td>
                    <td className="col-num rating">{problem.rating}</td>
                    <td className="col-num hide-sm">{formatNumber(problem.solvedCount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="field-hint">
            <ExternalLink size={12} aria-hidden="true" style={{ display: 'inline' }} /> Problems open on Codeforces.
          </p>
        </section>
      )}
    </div>
  );
}
