import React, { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Trash2 } from 'lucide-react';
import { Figures, PageHeader } from '../components/PageHeader';
import { StatusMessage } from '../components/StatusMessage';
import FormField, { SelectField } from '../components/FormField';
import { useUI } from '../context/contexts';
import useForm from '../hooks/useForm';
import { entryAdded, entryRemoved } from '../store/practiceLogSlice';
import { dateKey, filterLogEntries } from '../utils/stats';
import { validateLogEntry } from '../utils/validation';

const PLATFORM_OPTIONS = ['Codeforces', 'LeetCode', 'AtCoder', 'CodeChef', 'Other'];
const emptyEntry = () => ({
  title: '',
  platform: 'Codeforces',
  difficulty: 'Medium',
  url: '',
  date: dateKey(new Date()),
  notes: ''
});

export default function PracticeLogPage() {
  const dispatch = useDispatch();
  const { showToast } = useUI();
  const allEntries = useSelector((state) => state.practiceLog.entries);
  const { form, setForm, errors, field, validate } = useForm(emptyEntry());
  const [filters, setFilters] = useState({ search: '', platform: 'all', sort: 'newest' });
  const entries = useMemo(() => filterLogEntries(allEntries, filters), [allEntries, filters]);
  const today = dateKey(new Date());

  const stats = useMemo(() => {
    const weekAgo = new Date(`${today}T00:00`);
    weekAgo.setDate(weekAgo.getDate() - 6);
    return [
      { label: 'Problems logged', value: allEntries.length },
      { label: 'Last 7 days', value: allEntries.filter((e) => e.date >= dateKey(weekAgo)).length },
      { label: 'Hard problems', value: allEntries.filter((e) => e.difficulty === 'Hard').length }
    ];
  }, [allEntries, today]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate(validateLogEntry, today)) return;
    dispatch(
      entryAdded({
        ...form,
        id: crypto.randomUUID(),
        title: form.title.trim(),
        url: form.url.trim(),
        notes: form.notes.trim()
      })
    );
    setForm(emptyEntry());
    showToast('Problem logged');
  };

  const remove = (entry) => {
    if (!window.confirm(`Delete "${entry.title}" from your practice log?`)) return;
    dispatch(entryRemoved(entry.id));
    showToast('Entry deleted');
  };

  const setFilter = (event) => setFilters((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  return (
    <div className="page">
      <PageHeader title="Practice log" description="Keep notes on the problems you solve, on any site." />
      <Figures items={stats} />

      <section className="panel section" aria-label="Log a problem">
        <h2>Log a problem</h2>
        <form className="log-form" onSubmit={handleSubmit} noValidate>
          <FormField label="Problem name" {...field('title')} />
          <SelectField label="Platform" options={PLATFORM_OPTIONS} {...field('platform')} />
          <SelectField label="Difficulty" options={['Easy', 'Medium', 'Hard']} {...field('difficulty')} />
          <FormField label="Date solved" type="date" max={today} {...field('date')} />
          <FormField label="Link (optional)" type="url" placeholder="https://" {...field('url')} />
          <div className="field wide">
            <label htmlFor="log-notes">Notes (optional)</label>
            <textarea id="log-notes" {...field('notes')} placeholder="Key idea, mistake you made, what to revise…" />
            <span className={errors.notes ? 'field-error' : 'field-hint'}>
              {errors.notes ?? `${form.notes.length}/500`}
            </span>
          </div>
          <button type="submit" className="btn btn-primary">
            Add to log
          </button>
        </form>
      </section>

      <section className="panel section" aria-label="Your log">
        <h2>Your log</h2>
        <div className="filter-form">
          <div className="field">
            <label htmlFor="log-search">Search</label>
            <input
              id="log-search"
              name="search"
              type="search"
              value={filters.search}
              onChange={setFilter}
              placeholder="Name or notes"
            />
          </div>
          <SelectField
            label="Platform"
            name="platform"
            value={filters.platform}
            onChange={setFilter}
            options={[['all', 'All platforms'], ...PLATFORM_OPTIONS]}
          />
          <SelectField
            label="Sort by"
            name="sort"
            value={filters.sort}
            onChange={setFilter}
            options={[
              ['newest', 'Newest first'],
              ['oldest', 'Oldest first'],
              ['hardest', 'Hardest first']
            ]}
          />
        </div>

        {allEntries.length === 0 ? (
          <StatusMessage title="Your log is empty" message="Add the last problem you solved using the form above." />
        ) : entries.length === 0 ? (
          <StatusMessage title="No entries match" message="Try a different search or platform." />
        ) : (
          <ul className="simple-list">
            {entries.map((entry) => (
              <li key={entry.id}>
                <div>
                  <strong>
                    {entry.url ? (
                      <a href={entry.url} target="_blank" rel="noreferrer">
                        {entry.title}
                      </a>
                    ) : (
                      entry.title
                    )}
                  </strong>
                  <div className="muted small">
                    {entry.platform} ·{' '}
                    <span className={`difficulty-${entry.difficulty.toLowerCase()}`}>{entry.difficulty}</span> ·{' '}
                    {entry.date}
                  </div>
                  {entry.notes && <p className="small">{entry.notes}</p>}
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => remove(entry)}
                  aria-label={`Delete ${entry.title}`}
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
