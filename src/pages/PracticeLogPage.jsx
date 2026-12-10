import React, { useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import Figures from '../components/Figures';
import FormField from '../components/FormField';
import StatusMessage from '../components/StatusMessage';
import { useUI } from '../hooks/useUI';
import useNow from '../hooks/useNow';
import {
  entryAdded,
  entryRemoved,
  entryUpdated,
  selectLogEntries,
  selectVisibleEntries
} from '../store/practiceLogSlice';
import { dateKey } from '../utils/activity';
import { hasErrors, validateLogEntry } from '../utils/validation';

const PLATFORM_OPTIONS = ['Codeforces', 'LeetCode', 'AtCoder', 'CodeChef', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const emptyForm = () => ({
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
  const allEntries = useSelector(selectLogEntries);

  // ─── Add / edit form ───
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const titleRef = useRef(null);

  // ─── List controls ───
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('all');
  const [sort, setSort] = useState('newest');
  const filters = useMemo(() => ({ search, platform, sort }), [search, platform, sort]);
  const entries = useSelector((state) => selectVisibleEntries(state, filters));

  const now = useNow(60 * 60 * 1000); // current time, refreshed hourly
  const today = dateKey(new Date(now));
  const weekAgo = dateKey(new Date(now - 6 * 24 * 60 * 60 * 1000));
  const thisWeek = allEntries.filter((e) => e.date >= weekAgo).length;
  const hardCount = allEntries.filter((e) => e.difficulty === 'Hard').length;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const resetForm = () => {
    setForm(emptyForm());
    setErrors({});
    setEditingId(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateLogEntry(form, today);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    const entry = { ...form, title: form.title.trim(), url: form.url.trim(), notes: form.notes.trim() };
    if (editingId) {
      dispatch(entryUpdated({ ...entry, id: editingId }));
      showToast('Entry updated');
    } else {
      dispatch(entryAdded(entry));
      showToast('Problem logged');
    }
    resetForm();
  };

  const startEdit = (entry) => {
    setEditingId(entry.id);
    setForm({ ...entry });
    setErrors({});
    titleRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = (entry) => {
    if (!window.confirm(`Delete "${entry.title}" from your practice log?`)) return;
    dispatch(entryRemoved(entry.id));
    if (editingId === entry.id) resetForm();
    showToast('Entry deleted');
  };

  return (
    <div className="page">
      <PageHeader title="Practice log" description="Keep notes on the problems you solve, on any site." />

      <Figures
        items={[
          { label: 'Problems logged', value: allEntries.length },
          { label: 'Last 7 days', value: thisWeek },
          { label: 'Hard problems', value: hardCount }
        ]}
      />

      <section className="panel section" aria-labelledby="log-form-title">
        <h2 id="log-form-title">{editingId ? 'Edit entry' : 'Log a problem'}</h2>
        <form className="log-form" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Problem name"
            name="title"
            value={form.title}
            onChange={handleChange}
            error={errors.title}
            ref={titleRef}
          />
          <div className="field">
            <label htmlFor="log-platform">Platform</label>
            <select id="log-platform" name="platform" value={form.platform} onChange={handleChange}>
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="log-difficulty">Difficulty</label>
            <select id="log-difficulty" name="difficulty" value={form.difficulty} onChange={handleChange}>
              {DIFFICULTIES.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </div>
          <FormField
            label="Date solved"
            name="date"
            type="date"
            max={today}
            value={form.date}
            onChange={handleChange}
            error={errors.date}
          />
          <FormField
            label="Link (optional)"
            name="url"
            type="url"
            placeholder="https://"
            value={form.url}
            onChange={handleChange}
            error={errors.url}
          />
          <div className="field log-notes">
            <label htmlFor="log-notes">Notes (optional)</label>
            <textarea
              id="log-notes"
              name="notes"
              value={form.notes}
              onChange={handleChange}
              aria-invalid={errors.notes ? 'true' : undefined}
              aria-describedby="log-notes-count"
              placeholder="Key idea, mistake you made, what to revise…"
            />
            <span id="log-notes-count" className={errors.notes ? 'field-error' : 'field-hint'}>
              {errors.notes ?? `${form.notes.length}/500`}
            </span>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {editingId ? 'Save changes' : 'Add to log'}
            </button>
            {editingId && (
              <button type="button" className="btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel section" aria-labelledby="log-list-title">
        <div className="section-header">
          <h2 id="log-list-title">Your log</h2>
          <span className="muted">
            {entries.length} of {allEntries.length}
          </span>
        </div>

        <div className="filter-form log-controls">
          <div className="field">
            <label htmlFor="log-search">Search</label>
            <input
              id="log-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or notes"
            />
          </div>
          <div className="field">
            <label htmlFor="log-filter">Platform</label>
            <select id="log-filter" value={platform} onChange={(e) => setPlatform(e.target.value)}>
              <option value="all">All platforms</option>
              {PLATFORM_OPTIONS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="log-sort">Sort by</label>
            <select id="log-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="hardest">Hardest first</option>
            </select>
          </div>
        </div>

        {allEntries.length === 0 ? (
          <StatusMessage title="Your log is empty" message="Add the last problem you solved using the form above." />
        ) : entries.length === 0 ? (
          <StatusMessage title="No entries match" message="Try a different search or platform.">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setSearch('');
                setPlatform('all');
              }}
            >
              Clear filters
            </button>
          </StatusMessage>
        ) : (
          <ul className="log-list">
            {entries.map((entry) => (
              <li key={entry.id} className="log-item">
                <div className="log-item-main">
                  <strong>
                    {entry.url ? (
                      <a href={entry.url} target="_blank" rel="noreferrer">
                        {entry.title} <ExternalLink size={12} aria-hidden="true" style={{ display: 'inline' }} />
                      </a>
                    ) : (
                      entry.title
                    )}
                  </strong>
                  <span className="repo-meta">
                    <span>{entry.platform}</span>
                    <span className={`difficulty difficulty-${entry.difficulty.toLowerCase()}`}>
                      {entry.difficulty}
                    </span>
                    <span>{entry.date}</span>
                  </span>
                  {entry.notes && <p className="log-notes-text">{entry.notes}</p>}
                </div>
                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => startEdit(entry)}
                    aria-label={`Edit ${entry.title}`}
                  >
                    <Pencil size={14} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => remove(entry)}
                    aria-label={`Delete ${entry.title}`}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
