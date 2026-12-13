import React, { useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download, Monitor, Moon, Sun, Upload } from 'lucide-react';
import FormField from '../components/FormField';
import { useAuth, useUI } from '../context/contexts';
import useForm from '../hooks/useForm';
import { userDataCleared, userDataLoaded } from '../store/userDataActions';
import { getInitials } from '../utils/format';
import { passwordStrength, validatePasswordChange, validateProfile } from '../utils/validation';

const SECTIONS = [
  ['profile', 'Profile'],
  ['password', 'Password and security'],
  ['appearance', 'Appearance'],
  ['data', 'Your data'],
  ['delete', 'Delete profile']
];
const THEMES = [
  ['light', 'Light', Sun],
  ['dark', 'Dark', Moon],
  ['system', 'System', Monitor]
];
const STRENGTH = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user, updateName, changePassword, removeProfile } = useAuth();
  const { theme, setTheme, showToast } = useUI();
  const accounts = useSelector((state) => state.platforms.accounts);
  const goals = useSelector((state) => state.goals);
  const practiceLog = useSelector((state) => state.practiceLog.entries);
  const profile = useForm({ name: user.name });
  const password = useForm({ current: '', next: '', confirm: '' });
  const remove = useForm({ password: '' });
  const fileRef = useRef(null); // the hidden <input type="file"> used by Import
  const strength = passwordStrength(password.form.next);

  const saveName = (event) => {
    event.preventDefault();
    if (!profile.validate(validateProfile)) return;
    updateName(profile.form.name);
    showToast('Profile saved');
  };

  const savePassword = async (event) => {
    event.preventDefault();
    if (!password.validate(validatePasswordChange)) return;
    try {
      const result = await changePassword(password.form.current, password.form.next);
      if (!result.success) return password.setErrors({ current: result.message });
      password.setForm({ current: '', next: '', confirm: '' });
      showToast('Password updated');
    } catch (err) {
      password.setErrors({ current: err?.message || 'Could not change password.' });
    }
  };

  // Asks for the password, so nobody can delete a profile by accident
  const deleteProfile = async (event) => {
    event.preventDefault();
    try {
      const result = await removeProfile(user.userId, remove.form.password);
      if (!result.success) return remove.setErrors({ password: result.message });
      dispatch(userDataCleared()); // the route guard now sends us to /login
    } catch (err) {
      remove.setErrors({ password: err?.message || 'Could not remove profile.' });
    }
  };

  // Build a JSON file in the browser and download it
  const exportData = () => {
    const json = JSON.stringify({ accounts, goals, practiceLog }, null, 2);
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    link.download = 'algolens-data.json';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // Read a file made by Export and load it into Redux (MainLayout then saves it)
  const importData = async (event) => {
    const file = event.target.files[0];
    event.target.value = ''; // lets the same file be picked again later
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (typeof data !== 'object' || !data.goals || !Array.isArray(data.practiceLog)) throw new Error('wrong shape');
      dispatch(userDataLoaded({ userId: user.userId, data }));
      showToast('Data imported');
    } catch {
      showToast('That file is not an AlgoLens export');
    }
  };

  return (
    <div className="page">
      <section className="card settings-head" aria-label="Your profile">
        <span className="avatar avatar-lg" aria-hidden="true">
          {getInitials(user.name)}
        </span>
        <div>
          <h1>{user.name}</h1>
          <p className="muted">{user.email}</p>
        </div>
        <span className="badge">Saved in this browser</span>
      </section>

      <div className="settings-layout">
        <nav className="settings-nav" aria-label="Settings sections">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>

        <div className="settings-sections">
          <form id="profile" className="card form-grid" onSubmit={saveName} noValidate aria-label="Profile">
            <h2>Profile</h2>
            <div className="two-cols">
              <FormField label="Name" autoComplete="name" {...profile.field('name')} />
              <FormField label="Email" value={user.email} disabled hint="Your email is your login." />
            </div>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => profile.setForm({ name: user.name })}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save changes
              </button>
            </div>
          </form>

          <form id="password" className="card form-grid" onSubmit={savePassword} noValidate aria-label="Password">
            <h2>Password and security</h2>
            <div className="three-cols">
              <FormField label="Current password" type="password" {...password.field('current')} />
              <FormField label="New password" type="password" {...password.field('next')} />
              <FormField label="Confirm new password" type="password" {...password.field('confirm')} />
            </div>
            <div className="strength">
              <div className="strength-bar" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <span key={step} className={step <= strength ? `on s${strength}` : ''} />
                ))}
              </div>
              <span className="muted small">
                {STRENGTH[strength]} · at least 8 characters, with a letter and a number
              </span>
            </div>
            <button type="submit" className="btn btn-primary">
              Update password
            </button>
          </form>

          <section id="appearance" className="card form-grid" aria-label="Appearance">
            <h2>Appearance</h2>
            <div className="theme-options" role="radiogroup" aria-label="Theme">
              {THEMES.map(([value, label, Icon]) => (
                <label key={value} className={theme === value ? 'theme-option is-on' : 'theme-option'}>
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={theme === value}
                    onChange={() => setTheme(value)}
                  />
                  <Icon size={18} aria-hidden="true" />
                  {label}
                </label>
              ))}
            </div>
          </section>

          <section id="data" className="card form-grid" aria-label="Your data">
            <h2>Your data</h2>
            <p className="muted">Download your platforms, goals and practice log as a JSON file, or load one back.</p>
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => fileRef.current.click()}>
                <Upload size={16} /> Import
              </button>
              <button type="button" className="btn" onClick={exportData}>
                <Download size={16} /> Export
              </button>
              <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData} />
            </div>
          </section>

          <form
            id="delete"
            className="card form-grid danger-zone"
            onSubmit={deleteProfile}
            noValidate
            aria-label="Delete profile"
          >
            <h2>Delete profile</h2>
            <p className="muted">Removes your profile and all its data from this browser for good.</p>
            <FormField label="Your password" type="password" {...remove.field('password')} />
            <button type="submit" className="btn btn-danger">
              Delete profile
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
