import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../hooks/useUI';
import { removePlatform, selectAccounts } from '../../store/platformsSlice';
import { selectGoals } from '../../store/goalsSlice';
import { selectLogEntries } from '../../store/practiceLogSlice';

export default function DataSettings() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const { showToast } = useUI();
  const accounts = useSelector(selectAccounts);
  const goals = useSelector(selectGoals);
  const practiceLog = useSelector(selectLogEntries);
  const platformCount = Object.keys(accounts).length;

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
    </div>
  );
}
