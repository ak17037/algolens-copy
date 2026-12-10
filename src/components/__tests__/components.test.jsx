import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormField from '../FormField';
import StatusMessage from '../StatusMessage';

describe('FormField', () => {
  it('links the label, hint and error to the input', () => {
    render(
      <FormField label="Email" hint="We never share it." error="Enter your email." value="" onChange={() => {}} />
    );
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('We never share it. Enter your email.');
  });

  it('is not marked invalid without an error', () => {
    render(<FormField label="Name" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Name')).not.toHaveAttribute('aria-invalid');
  });
});

describe('StatusMessage', () => {
  it('announces errors as alerts and runs the action', async () => {
    const onRetry = vi.fn();
    render(
      <StatusMessage variant="error" title="Could not load" message="Network down">
        <button onClick={onRetry}>Retry</button>
      </StatusMessage>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Could not load');
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('uses a polite status role for empty states', () => {
    render(<StatusMessage title="Nothing yet" />);
    expect(screen.getByRole('status')).toHaveTextContent('Nothing yet');
  });
});
