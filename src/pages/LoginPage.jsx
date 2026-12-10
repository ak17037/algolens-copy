import React, { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, Sparkles, Zap } from 'lucide-react';
import Brand from '../components/Brand';
import FormField from '../components/FormField';
import ProfileChooser from '../components/ProfileChooser';
import Toast from '../components/Toast';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../hooks/useUI';
import { listProfiles } from '../services/auth';
import { getInitials } from '../utils/format';
import useChartTheme from '../hooks/useChartTheme';
import { PLATFORMS } from '../config/platforms';
import { hasErrors, validateLogin, validateRegister } from '../utils/validation';

const EMPTY_FORM = { name: '', email: '', password: '', confirm: '' };

export default function LoginPage() {
  const { isAuthenticated, login, register, loginDemo, removeProfile } = useAuth();
  const { showToast } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get('mode'); // 'register' | 'email' | null
  const isRegister = mode === 'register';
  const { series } = useChartTheme();

  const [profiles, setProfiles] = useState(listProfiles); // profiles saved on this device
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formMessage, setFormMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // useRef keeps a reference to each <input> so we can focus the first invalid one
  const inputRefs = useRef({});

  // After logging in, go back to the page the user originally asked for
  const destination = location.state?.from ?? '/dashboard';

  if (isAuthenticated) return <Navigate to={destination} replace />;

  // Which screen to show
  let view = 'email';
  if (isRegister) view = 'register';
  else if (selectedProfile) view = 'profile';
  else if (mode !== 'email' && profiles.length > 0) view = 'choose';

  const resetMessages = () => {
    setErrors({});
    setFormMessage('');
  };

  const goTo = (nextMode) => {
    setSelectedProfile(null);
    setForm(EMPTY_FORM);
    resetMessages();
    setSearchParams(nextMode ? { mode: nextMode } : {});
  };

  const chooseProfile = (profile) => {
    setSelectedProfile(profile);
    setForm({ ...EMPTY_FORM, email: profile.email });
    resetMessages();
  };

  const handleRemove = async (profile, password) => {
    const result = await removeProfile(profile.id, password);
    if (result.success) {
      setProfiles(listProfiles());
      showToast(`${profile.name} was removed from this device`);
    }
    return result;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormMessage('');

    const validationErrors = isRegister ? validateRegister(form) : validateLogin(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) {
      const firstInvalid = Object.keys(validationErrors)[0];
      inputRefs.current[firstInvalid]?.focus();
      return;
    }

    setSubmitting(true);
    const result = isRegister
      ? await register({ name: form.name, email: form.email, password: form.password })
      : await login(form.email, form.password);
    setSubmitting(false);

    if (result.success) navigate(destination, { replace: true });
    else {
      setFormMessage(result.message);
      inputRefs.current.password?.focus();
    }
  };

  const handleDemo = async () => {
    setSubmitting(true);
    await loginDemo();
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

  const firstName = selectedProfile?.name.split(' ')[0];
  const headings = {
    choose: ['Choose a profile', 'Profiles saved in this browser. Pick yours to log in.'],
    profile: [`Welcome back, ${firstName}`, 'Enter your password to continue.'],
    email: ['Welcome back', 'Log in with your email and password.'],
    register: ['Create a profile', 'Your platforms, goals and practice log are encrypted in this browser.']
  };
  const [heading, subheading] = headings[view];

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
            <button type="button" aria-pressed={!isRegister} onClick={() => isRegister && goTo(null)}>
              Log in
            </button>
            <button type="button" aria-pressed={isRegister} onClick={() => !isRegister && goTo('register')}>
              Sign up
            </button>
          </div>

          <div>
            <h1>{heading}</h1>
            <p className="muted">{subheading}</p>
          </div>

          {formMessage && (
            <p className="form-message" role="alert">
              {formMessage}
            </p>
          )}

          {view === 'choose' ? (
            <>
              <ProfileChooser
                profiles={profiles}
                onSelect={chooseProfile}
                onAdd={() => goTo('register')}
                onRemove={handleRemove}
              />
              <button type="button" className="text-btn" onClick={() => goTo('email')}>
                Log in with a different email
              </button>
            </>
          ) : (
            <form
              className="form-grid"
              onSubmit={handleSubmit}
              noValidate
              aria-label={isRegister ? 'Sign up form' : 'Log in form'}
            >
              {view === 'profile' && (
                <div className="profile-card is-static">
                  <span className="avatar avatar-lg" aria-hidden="true">
                    {getInitials(selectedProfile.name)}
                  </span>
                  <span className="profile-text">
                    <strong>{selectedProfile.name}</strong>
                    <span>{selectedProfile.email}</span>
                  </span>
                </div>
              )}
              {isRegister && <FormField label="Name" autoComplete="name" {...inputProps('name')} />}
              {view !== 'profile' && (
                <FormField label="Email" type="email" autoComplete="email" {...inputProps('email')} />
              )}
              <FormField
                label="Password"
                type="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                hint={isRegister ? 'At least 8 characters, with a letter and a number.' : undefined}
                autoFocus={view === 'profile'}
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
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Checking…' : isRegister ? 'Create profile' : 'Log in'}
                {!submitting && <ArrowRight size={15} aria-hidden="true" />}
              </button>
            </form>
          )}

          {view !== 'choose' && profiles.length > 0 && (
            <button type="button" className="text-btn" onClick={() => goTo(null)}>
              ← Choose another profile
            </button>
          )}

          <div className="divider">OR</div>

          <button type="button" className="btn" onClick={handleDemo} disabled={submitting}>
            <Zap size={15} aria-hidden="true" />
            Use the demo account
          </button>

          {!isRegister && (
            <p className="muted">
              New to AlgoLens?{' '}
              <button type="button" className="text-btn" onClick={() => goTo('register')}>
                Create a profile
              </button>
            </p>
          )}

          <p className="field-hint">
            <Lock size={12} aria-hidden="true" style={{ display: 'inline' }} /> Profiles stay in this browser. Passwords
            are hashed and your data is encrypted.
          </p>
        </main>
      </div>
      <Toast />
    </div>
  );
}
