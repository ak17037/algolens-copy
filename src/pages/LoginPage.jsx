import React, { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Sparkles, Zap } from 'lucide-react';
import Brand from '../components/Brand';
import FormField from '../components/FormField';
import { useAuth } from '../hooks/useAuth';
import useChartTheme from '../hooks/useChartTheme';
import { PLATFORMS } from '../config/platforms';
import { hasErrors, validateLogin, validateRegister } from '../utils/validation';

const EMPTY_FORM = { name: '', email: '', password: '', confirm: '' };

export default function LoginPage() {
  const { isAuthenticated, login, register, loginDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isRegister = searchParams.get('mode') === 'register';
  const { series } = useChartTheme();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');

  // useRef keeps a reference to each <input> so we can focus the first invalid one
  const inputRefs = useRef({});

  // After logging in, go back to the page the user originally asked for
  const destination = location.state?.from ?? '/dashboard';

  if (isAuthenticated) return <Navigate to={destination} replace />;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const switchMode = () => {
    setSearchParams(isRegister ? {} : { mode: 'register' });
    setErrors({});
    setFormMessage('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormMessage('');

    const validationErrors = isRegister ? validateRegister(form) : validateLogin(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      const firstInvalid = Object.keys(validationErrors)[0];
      inputRefs.current[firstInvalid]?.focus();
      return;
    }

    const result = isRegister
      ? register({ name: form.name, email: form.email, password: form.password })
      : login(form.email, form.password);

    if (result.success) navigate(destination, { replace: true });
    else setFormMessage(result.message);
  };

  const handleDemo = () => {
    loginDemo();
    navigate(destination, { replace: true });
  };

  // Shared props for each input: controlled value + change handler + ref
  const inputProps = (name) => ({
    name,
    value: form[name],
    onChange: handleChange,
    error: errors[name],
    ref: (element) => {
      inputRefs.current[name] = element;
    }
  });

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Left: picture panel (stacks on top on phones) */}
        <aside className="auth-visual">
          <div className="form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <Brand tagline="CP Intelligence Dashboard" />
            <Link
              to="/"
              className="btn btn-sm"
              style={{ background: 'rgb(255 255 255 / 0.12)', color: '#fff', borderColor: 'transparent' }}
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Home
            </Link>
          </div>
          <div>
            <span className="badge">
              <Sparkles size={12} aria-hidden="true" />
              Unified CP analytics
            </span>
            <h2 style={{ marginTop: 14 }}>
              Practice everywhere.
              <br />
              Understand it in one place.
            </h2>
            <p>Live ratings, solved counts and contest history from five coding platforms.</p>
            <ul className="auth-platforms">
              {PLATFORMS.map((platform) => (
                <li key={platform.id}>
                  <span className="sync-dot" style={{ background: series[platform.id] }} aria-hidden="true" />
                  {platform.name}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Right: the form */}
        <main className="auth-form">
          <div className="segmented" role="group" aria-label="Choose form">
            <button type="button" aria-pressed={!isRegister} onClick={() => isRegister && switchMode()}>
              Log in
            </button>
            <button type="button" aria-pressed={isRegister} onClick={() => !isRegister && switchMode()}>
              Sign up
            </button>
          </div>

          <div>
            <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
            <p className="muted">
              {isRegister ? 'Your platforms and goals are saved to this account.' : 'Log in to see your dashboard.'}
            </p>
          </div>

          {formMessage && (
            <p className="form-message" role="alert">
              {formMessage}
            </p>
          )}

          <form
            className="form-grid"
            onSubmit={handleSubmit}
            noValidate
            aria-label={isRegister ? 'Sign up form' : 'Log in form'}
          >
            {isRegister && <FormField label="Name" autoComplete="name" {...inputProps('name')} />}
            <FormField label="Email" type="email" autoComplete="email" {...inputProps('email')} />
            <FormField
              label="Password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              hint={isRegister ? 'At least 8 characters, with a letter and a number.' : undefined}
              {...inputProps('password')}
            />
            {isRegister && (
              <FormField
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                {...inputProps('confirm')}
              />
            )}
            <button type="submit" className="btn btn-primary">
              {isRegister ? 'Create account' : 'Log in'}
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </form>

          <div className="divider">OR</div>

          <button type="button" className="btn" onClick={handleDemo}>
            <Zap size={15} aria-hidden="true" />
            Use the demo account
          </button>

          <p className="muted">
            {isRegister ? 'Already have an account? ' : 'New to AlgoLens? '}
            <button type="button" className="text-btn" onClick={switchMode}>
              {isRegister ? 'Log in' : 'Create an account'}
            </button>
          </p>
        </main>
      </div>
    </div>
  );
}
