import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BarChart3, Link2, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import Brand from '../components/Brand';
import ThemeToggle from '../components/ThemeToggle';
import { PLATFORMS } from '../config/platforms';
import { useAuth } from '../context/contexts';

const FEATURES = [
  {
    icon: Link2,
    title: 'Connect by username',
    text: 'Add your handle on each site. Only public data is read, so no passwords are needed.'
  },
  {
    icon: Trophy,
    title: 'One scoreboard',
    text: 'Ratings, solved problems and contests from every platform in one table.'
  },
  {
    icon: BarChart3,
    title: 'Real charts',
    text: 'Rating history, difficulty split, topics and activity, drawn from live data.'
  },
  {
    icon: Target,
    title: 'Goals and practice',
    text: 'Set a target, log problems, get recommendations and compare with friends.'
  }
];

export default function LandingPage() {
  const { isAuthenticated, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const handleDemo = async () => {
    setBusy(true);
    try {
      const result = await loginDemo();
      navigate(result?.success ? '/dashboard' : '/login');
    } catch {
      navigate('/login');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <header className="public-header">
        <div className="wrap public-header-inner">
          <Brand tagline="CP Intelligence Dashboard" />
          <div className="form-actions">
            <ThemeToggle />
            <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn-sm">
              {isAuthenticated ? 'Open dashboard' : 'Log in'}
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero wrap">
          <span className="badge">
            <Sparkles size={12} /> Live data from 5 coding platforms
          </span>
          <h1>
            Practice everywhere. <em>Understand</em> it in one place.
          </h1>
          <p className="hero-lede">
            AlgoLens pulls your Codeforces, LeetCode, AtCoder, CodeChef and GitHub profiles into one dashboard, so you
            can see your ratings and solved problems without opening five tabs.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={handleDemo} disabled={busy}>
              <Zap size={15} /> {busy ? 'Opening demo…' : 'Try the demo account'}
            </button>
            <Link to="/login?mode=register" className="btn">
              Create a profile
            </Link>
          </div>
        </section>

        <section className="wrap landing-section" aria-labelledby="features-title">
          <span className="eyebrow">What you get</span>
          <h2 id="features-title">Everything you practise, in one place.</h2>
          <ul className="feature-grid">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="panel">
                <span className="feature-icon">
                  <Icon size={20} />
                </span>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap landing-section" aria-labelledby="sources-title">
          <span className="eyebrow">Data sources</span>
          <h2 id="sources-title">Where the numbers come from</h2>
          <ul className="pill-list">
            {PLATFORMS.map((p) => (
              <li key={p.id}>
                <span className="dot" style={{ background: p.color }} /> {p.name}{' '}
                <span className="muted">{p.source}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
