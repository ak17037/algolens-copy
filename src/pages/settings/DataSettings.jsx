import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, Trash2, UserX } from 'lucide-react';
import FormField from '../../components/FormField';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../hooks/useUI';
import { removePlatform, selectAccounts } from '../../store/platformsSlice';
import { selectGoals } from '../../store/goalsSlice';
import { selectLogEntries } from '../../store/practiceLogSlice';
import { userDataCleared } from '../../store/userDataActions';

export default function DataSettings() {
  const dispatch = useDispatch();
  const { user, removeProfile } = useAuth();
  const { showToast } = useUI();
  const accounts = useSelector(selectAccounts);
  const goals = useSelector(selectGoals);
  const practiceLog = useSelector(selectLogEntries);
  const platformCount = Object.keys(accounts).length;
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Deleting needs the password, so nobody can wipe a profile from an unlocked screen by accident
  const deleteProfile = async (event) => {
    event.preventDefault();
    if (!deletePassword) {
      setDeleteError('Enter your password to confirm.');
      return;
    }
    setDeleting(true);
    const result = await removeProfile(user.userId, deletePassword);
    setDeleting(false);
    if (!result.success) {
      setDeleteError(result.message);
      return;
    }
    dispatch(userDataCleared()); // the profile is gone; ProtectedRoute sends us to /login
  };

  // Builds a JSON file in the browser and downloads it
  const exportData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      user: { name: user.name, email: user.email },
      goals,
      platforms: accounts,
      practiceLog
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `algolens-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const removeAll = () => {
    if (!window.confirm(`Remove all ${platformCount} connected platforms? Your goal and account stay.`)) return;
    Object.keys(accounts).forEach((id) => dispatch(removePlatform(id)));
    showToast('All platforms removed');
  };

  return (
    <div className="form-grid">
      <div className="section">
        <h3>Export your data</h3>
        <p className="muted">
          Download your goal, practice log and the latest stats for every platform as a JSON file.
        </p>
        <div className="form-actions">
          <button type="button" className="btn" onClick={exportData}>
            <Download size={16} aria-hidden="true" />
            Download JSON
          </button>
        </div>
      </div>
      <div className="section">
        <h3>Remove connected platforms</h3>
        <p className="muted">
          Deletes the saved usernames and stats from this browser. You can connect them again later.
        </p>
        <div className="form-actions">
          <button type="button" className="btn btn-danger" onClick={removeAll} disabled={platformCount === 0}>
            <Trash2 size={16} aria-hidden="true" />
            Remove all platforms
          </button>
        </div>
      </div>
      <form className="section" onSubmit={deleteProfile} noValidate>
        <h3>Delete this profile</h3>
        <p className="muted">
          Removes your profile, goal, practice log and platform data from this browser for good. This can't be undone.
        </p>
        <FormField
          label="Your password"
          type="password"
          autoComplete="current-password"
          value={deletePassword}
          onChange={(e) => {
            setDeletePassword(e.target.value);
            setDeleteError('');
          }}
          error={deleteError}
        />
        <div className="form-actions">
          <button type="submit" className="btn btn-danger" disabled={deleting}>
            <UserX size={16} aria-hidden="true" />
            {deleting ? 'Checking…' : 'Delete profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
