import React, { useId } from 'react';

// Label + input + hint + error message, linked for screen readers.
// Other props (value, onChange, type, ref…) are passed to the <input>.
export default function FormField({ label, error, hint, ...inputProps }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        {...inputProps}
      />
      {(error || hint) && (
        <span id={`${id}-msg`} className={error ? 'field-error' : 'field-hint'}>
          {error || hint}
        </span>
      )}
    </div>
  );
}

// Same idea for a dropdown. options: ['A', 'B'] or [['value', 'Label'], ...]
export function SelectField({ label, options, ...selectProps }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} {...selectProps}>
        {options.map((option) => {
          const [value, text] = Array.isArray(option) ? option : [option, option];
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </div>
  );
}
