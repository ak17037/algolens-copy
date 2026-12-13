import React, { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Lock, Zap } from 'lucide-react';
import Brand from '../components/Brand';
import FormField from '../components/FormField';
import ProfileChooser from '../components/ProfileChooser';
import Toast from '../components/Toast';
import { useAuth, useUI } from '../context/contexts';
import useForm from '../hooks/useForm';
import { listProfiles } from '../services/auth';
import { PLATFORMS } from '../config/platforms';
import { validateLogin, validateRegister } from '../utils/validation';

const EMPTY = { name: '', email: '', password: '', confirm: '' };

export default function LoginPage() {
  const { isAuthenticated, login, register, loginDemo, removeProfile } = useAuth();
  const { showToast } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isRegister = searchParams.get('mode') === 'register'; // the URL decides which form shows

  const [profiles, setProfiles] = useState(listProfiles); // profiles saved in this browser
  const [selected, setSelected] = useState(null); // profile picked from the chooser
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const { form, setForm, setErrors, field, validate } = useForm(EMPTY);
  const passwordRef = useRef(null); // useRef: lets us focus the password box after a wrong password

  const destination = location.state?.from ?? '/dashboard'; // go back to the page the user asked for
  if (isAuthenticated) return <Navigate to={destination} replace />;

  let view = 'email';
  if (isRegister) view = 'register';
  else if (selected) view = 'profile';
  else if (profiles.length > 0) view = 'choose'; // every profile in this browser is in the list

  const goTo = (nextMode) => {
    setSelected(null);
    setForm(EMPTY);
    setErrors({});
    setMessage('');
    setSearchParams(nextMode ? { mode: nextMode } : {});
  };

  const choose = (profile) => {
    setSelected(profile);
    setForm({ ...EMPTY, email: profile.email });
    setErrors({});
    setMessage('');
  };

  const handleRemove = async (profile, password) => {
    const result = await removeProfile(profile.id, password);
    if (result.success) {
      setProfiles(listProfiles());
      showToast(`${profile.name} was removed from this device`);
    }
    return result;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!validate(isRegister ? validateRegister : validateLogin)) return;
    setBusy(true);
    try {
      const result = isRegister ? await register(form) : await login(form.email, form.password);
      if (result.success) return navigate(destination, { replace: true });
      setMessage(result.message);
      passwordRef.current?.focus();
    } catch (err) {
      setMessage(err?.message || 'Could not check your password. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemo = async () => {
    setMessage('');
    setBusy(true);
    try {
      const result = await loginDemo();
      if (result?.success) return navigate(destination, { replace: true });
      setMessage(result?.message || 'Could not open the demo account.');
    } catch (err) {
      setMessage(err?.message || 'Could not open the demo account.');
    } finally {
      setBusy(false);
    }
  };

  const titles = {
    choose: ['Choose a profile', 'Profiles saved in this browser. Pick yours to log in.'],
    profile: [`Welcome back, ${selected?.name.split(' ')[0]}`, 'Enter your password to continue.'],
    email: ['Welcome back', 'Log in with your email and password.'],
    register: ['Create a profile', 'Your platforms, goals and practice log are encrypted in this browser.']
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <aside className="auth-visual">
          <div className="section-header">
            <Brand tagline="CP Intelligence Dashboard" />
            <Link to="/" className="btn btn-sm btn-glass">
              <ArrowLeft size={14} /> Home
            </Link>
          </div>
          <div>
            <h2>
              Practice everywhere.
              <br />
              Understand it in one place.
            </h2>
            <p>Live ratings, solved counts and contest history from five coding platforms.</p>
            <ul className="pill-list">
              {PLATFORMS.map((p) => (
                <li key={p.id}>
                  <span className="dot" style={{ background: p.color }} /> {p.name}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <main className="auth-form">
          <div className="segmented" role="group" aria-label="Choose form">
            <button type="button" aria-pressed={!isRegister} onClick={() => goTo(null)}>
              Log in
            </button>
            <button type="button" aria-pressed={isRegister} onClick={() => goTo('register')}>
              Sign up
            </button>
          </div>
          <div>
            <h1>{titles[view][0]}</h1>
            <p className="muted">{titles[view][1]}</p>
          </div>
          {message && (
            <p className="form-message" role="alert">
              {message}
            </p>
          )}

          {view === 'choose' ? (
            <>
              <ProfileChooser
                profiles={profiles}
                onSelect={choose}
                onAdd={() => goTo('register')}
                onRemove={handleRemove}
              />
            </>
          ) : (
            <form
              className="form-grid"
              onSubmit={handleSubmit}
              noValidate
              aria-label={isRegister ? 'Sign up form' : 'Log in form'}
            >
              {view === 'profile' && (
                <p className="profile-card">
                  <strong>{selected.name}</strong>&nbsp;<span className="muted">{selected.email}</span>
                </p>
              )}
              {isRegister && <FormField label="Name" autoComplete="name" {...field('name')} />}
              {view !== 'profile' && <FormField label="Email" type="email" autoComplete="email" {...field('email')} />}
              <FormField
                label="Password"
                type="password"
                ref={passwordRef}
                autoFocus={view === 'profile'}
                hint={isRegister ? 'At least 8 characters, with a letter and a number.' : undefined}
                {...field('password')}
              />
              {isRegister && <FormField label="Confirm password" type="password" {...field('confirm')} />}
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Checking…' : isRegister ? 'Create profile' : 'Log in'}
              </button>
              {profiles.length > 0 && (
                <button type="button" className="text-btn" onClick={() => goTo(null)}>
                  ← Choose another profile
                </button>
              )}
            </form>
          )}

          <div className="divider">OR</div>
          <button type="button" className="btn" onClick={handleDemo} disabled={busy}>
            <Zap size={15} /> Use the demo account
          </button>
          <p className="field-hint">
            <Lock size={12} className="inline" /> Profiles stay in this browser. Passwords are hashed and your data is
            encrypted.
          </p>
        </main>
      </div>
      <Toast />
    </div>
  );
}
