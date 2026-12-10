import { useState } from 'react';
import { hasErrors } from '../utils/validation';

// Controlled form state shared by every form in the app.
// field('email') gives a <FormField> its name, value, onChange and error in one go.
export default function useForm(initialValues) {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined })); // clear the field's error while typing
  };

  // Runs a validator from utils/validation.js, shows its errors and returns true if the form is valid
  const validate = (validator, ...args) => {
    const found = validator(form, ...args);
    setErrors(found);
    return !hasErrors(found);
  };

  const field = (name) => ({ name, value: form[name], onChange: handleChange, error: errors[name] });

  return { form, setForm, errors, setErrors, field, validate };
}
