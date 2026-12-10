import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import FormField from './FormField';
import { getInitials } from '../utils/format';

/**
 * "Choose a profile" list for the login page.
 * Clicking a profile → onSelect(profile). Removing one asks for that profile's password first.
 */
export default function ProfileChooser({ profiles, onSelect, onAdd, onRemove }) {
  const [removing, setRemoving] = useState(null); // profile being removed
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const cancelRemove = () => {
    setRemoving(null);
    setPassword('');
    setError('');
  };

  const confirmRemove = async (event) => {
    event.preventDefault();
    if (!password) {
      setError('Enter the password for this profile.');
      return;
    }
    setBusy(true);
    const result = await onRemove(removing, password);
    setBusy(false);
    if (result.success) cancelRemove();
    else setError(result.message);
  };

  return (
    <div className="profile-chooser">
      <ul className="profile-list">
        {profiles.map((profile) => (
          <li key={profile.id} className="profile-row">
            <button type="button" className="profile-card" onClick={() => onSelect(profile)}>
              <span className="avatar avatar-lg" aria-hidden="true">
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
              onClick={() => {
                cancelRemove();
                setRemoving(profile);
              }}
              aria-label={`Remove ${profile.name} from this device`}
              title="Remove from this device"
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>

      {removing && (
        <form className="panel remove-profile" onSubmit={confirmRemove} noValidate>
          <div className="section-header">
            <strong>Remove {removing.name}?</strong>
            <button
              type="button"
              className="btn btn-icon btn-quiet"
              onClick={cancelRemove}
              aria-label="Cancel removing"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="muted">
            This deletes the profile and all its saved data from this browser. It can't be undone.
          </p>
          <FormField
            label={`Password for ${removing.name}`}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError('');
            }}
            error={error}
          />
          <div className="form-actions">
            <button type="submit" className="btn btn-danger" disabled={busy}>
              {busy ? 'Checking…' : 'Remove profile'}
            </button>
            <button type="button" className="btn" onClick={cancelRemove}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <button type="button" className="btn" onClick={onAdd}>
        <Plus size={16} aria-hidden="true" />
        Add profile
      </button>
    </div>
  );
}
