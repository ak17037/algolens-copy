import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Download } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import FormField from '../components/FormField';
import { useAuth, useUI } from '../context/contexts';
import useForm from '../hooks/useForm';
import { userDataCleared } from '../store/userDataActions';
import { validatePasswordChange, validateProfile } from '../utils/validation';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user, updateName, changePassword, removeProfile } = useAuth();
  const { showToast } = useUI();
  const platforms = useSelector((state) => state.platforms.accounts);
  const goals = useSelector((state) => state.goals);
  const practiceLog = useSelector((state) => state.practiceLog.entries);
  const profile = useForm({ name: user.name });
  const password = useForm({ current: '', next: '', confirm: '' });
  const remove = useForm({ password: '' });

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
      showToast('Password changed');
    } catch (err) {
      password.setErrors({ current: err?.message || 'Could not change password.' });
    }
  };

  // Needs the password, so nobody can delete a profile from an unlocked screen by accident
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

  // Builds a JSON file in the browser and downloads it
  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify({ user: { name: user.name, email: user.email }, platforms, goals, practiceLog }, null, 2)],
      { type: 'application/json' }
    );
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'algolens-data.json';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="page narrow">
      <PageHeader title="Settings" />

      <form className="panel form-grid" onSubmit={saveName} noValidate aria-label="Profile">
        <h2>Profile</h2>
        <FormField label="Name" autoComplete="name" {...profile.field('name')} />
        <FormField label="Email" value={user.email} readOnly hint="Your email is your login and can't be changed." />
        <button type="submit" className="btn btn-primary">
          Save profile
        </button>
      </form>

      <form className="panel form-grid" onSubmit={savePassword} noValidate aria-label="Password">
        <h2>Password</h2>
        <FormField label="Current password" type="password" {...password.field('current')} />
        <FormField
          label="New password"
          type="password"
          hint="At least 8 characters, with a letter and a number."
          {...password.field('next')}
        />
        <FormField label="Confirm new password" type="password" {...password.field('confirm')} />
        <button type="submit" className="btn btn-primary">
          Change password
        </button>
      </form>

      <section className="panel form-grid" aria-label="Your data">
        <h2>Your data</h2>
        <p className="muted">Download your goal, practice log and platform stats as a JSON file.</p>
        <button type="button" className="btn" onClick={exportData}>
          <Download size={16} /> Download JSON
        </button>
      </section>

      <form className="panel form-grid danger-zone" onSubmit={deleteProfile} noValidate aria-label="Delete profile">
        <h2>Delete this profile</h2>
        <p className="muted">Removes your profile and all its data from this browser for good.</p>
        <FormField label="Your password" type="password" {...remove.field('password')} />
        <button type="submit" className="btn btn-danger">
          Delete profile
        </button>
      </form>
    </div>
  );
}
