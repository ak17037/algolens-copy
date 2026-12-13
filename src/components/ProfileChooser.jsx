import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import FormField from './FormField';
import { getInitials } from '../utils/format';

// "Choose a profile" list on the login page. Removing a profile asks for its password first.
export default function ProfileChooser({ profiles, onSelect, onAdd, onRemove }) {
  const [removing, setRemoving] = useState(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const startRemove = (profile) => {
    setRemoving(profile);
    setPassword('');
    setError('');
  };

  const confirmRemove = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await onRemove(removing, password);
      if (result.success) setRemoving(null);
      else setError(result.message);
    } catch (err) {
      setError(err?.message || 'Could not remove this profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="form-grid">
      <ul className="profile-list">
        {profiles.map((profile) => (
          <li key={profile.id}>
            <button type="button" className="profile-card" onClick={() => onSelect(profile)}>
              <span className="avatar" aria-hidden="true">
                {getInitials(profile.name)}
              </span>
              <span className="profile-text">
                <strong>{profile.name}</strong>
                <span>{profile.email}</span>
              </span>
            </button>
            <button
              type="button"
              className="btn btn-icon btn-quiet"
              onClick={() => startRemove(profile)}
              aria-label={`Remove ${profile.name} from this device`}
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>

      {removing && (
        <form className="panel form-grid danger-zone" onSubmit={confirmRemove} noValidate>
          <strong>Remove {removing.name}?</strong>
          <p className="muted">This deletes the profile and all its saved data from this browser.</p>
          <FormField
            label={`Password for ${removing.name}`}
            type="password"
            value={password}
            error={error}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="form-actions">
            <button type="submit" className="btn btn-danger" disabled={busy}>
              {busy ? 'Removing…' : 'Remove profile'}
            </button>
            <button type="button" className="btn" onClick={() => setRemoving(null)} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <button type="button" className="btn" onClick={onAdd}>
        <Plus size={16} /> Add profile
      </button>
    </div>
  );
}
