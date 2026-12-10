import React, { useState } from 'react';
import FormField from '../../components/FormField';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../hooks/useUI';
import { validateName } from '../../utils/validation';

export default function ProfileSettings() {
  const { user, updateName } = useAuth();
  const { showToast } = useUI();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const message = validateName(name);
    setError(message);
    if (message) return;
    updateName(name);
    showToast('Profile saved');
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Name"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError('');
        }}
        error={error}
        autoComplete="name"
      />
      <FormField label="Email" value={user.email} readOnly hint="Your email is your login and can't be changed." />
      <div className="form-actions">
        <button type="submit" className="btn btn-primary">
          Save profile
        </button>
      </div>
    </form>
  );
}
