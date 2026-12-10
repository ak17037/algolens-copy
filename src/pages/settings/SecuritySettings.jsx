import React, { useState } from 'react';
import FormField from '../../components/FormField';
import { useAuth } from '../../hooks/useAuth';
import { useUI } from '../../hooks/useUI';
import { hasErrors, validatePasswordChange } from '../../utils/validation';

const EMPTY = { current: '', next: '', confirm: '' };

export default function SecuritySettings() {
  const { changePassword } = useAuth();
  const { showToast } = useUI();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validatePasswordChange(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setBusy(true);
    const result = await changePassword(form.current, form.next);
    setBusy(false);
    if (!result.success) {
      setErrors({ current: result.message });
      return;
    }
    setForm(EMPTY);
    showToast('Password changed');
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit} noValidate>
      <FormField
        label="Current password"
        name="current"
        type="password"
        autoComplete="current-password"
        value={form.current}
        onChange={handleChange}
        error={errors.current}
      />
      <FormField
        label="New password"
        name="next"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter and a number."
        value={form.next}
        onChange={handleChange}
        error={errors.next}
      />
      <FormField
        label="Confirm new password"
        name="confirm"
        type="password"
        autoComplete="new-password"
        value={form.confirm}
        onChange={handleChange}
        error={errors.confirm}
      />
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Checking…' : 'Change password'}
        </button>
      </div>
    </form>
  );
}
