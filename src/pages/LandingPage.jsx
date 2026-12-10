import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, Link2, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import Brand from '../components/Brand';
import ThemeToggle from '../components/ThemeToggle';
import { PLATFORMS } from '../config/platforms';
import { useAuth } from '../hooks/useAuth';
import useChartTheme from '../hooks/useChartTheme';

// Example rows for the preview card (labelled as an example of public profiles)
const EXAMPLE_ROWS = [
  { id: 'codeforces', handle: 'tourist', rating: '3,000+', solved: '2,000+' },
  { id: 'leetcode', handle: 'lee215', rating: '2,200+', solved: '700+' },
  { id: 'codechef', handle: 'gennady.korotkevich', rating: '3,000+', solved: '—' },
  { id: 'atcoder', handle: 'chokudai', rating: '—', solved: '800+' }
];

const FEATURES = [
  {
    icon: Link2,
    title: 'Connect by username',
    text: 'Add your handle on each site. Public data only, so no passwords are needed.'
  },
  {
    icon: Trophy,
    title: 'One scoreboard',
    text: 'Ratings, solved problems and contests from every platform in one table.'
  },
  {
    icon: BarChart3,
    title: 'Real charts',
    text: 'Rating history, difficulty split, topics and monthly activity, drawn from live data.'
  },
  {
    icon: Target,
    title: 'Goal tracking',
    text: 'Set a solved-problems target and a deadline, and see the weekly pace you need.'
  }
];

export default function LandingPage() {
  const { isAuthenticated, loginDemo } = useAuth();
  const navigate = useNavigate();
  const { series } = useChartTheme();

  const handleDemo = async () => {
    await loginDemo();
    navigate('/dashboard');
  };

  return (
    <>
      <header className="public-header">
        <div className="public-header-inner">
          <Brand tagline="CP Intelligence Dashboard" />
          <div className="public-header-actions">
            <ThemeToggle />
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary btn-sm">
                Open dashboard
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : (
              <Link to="/login" className="btn btn-sm">
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="hero wrap">
          <span className="badge">
            <Sparkles size={12} aria-hidden="true" />
            Live data from 5 coding platforms
          </span>
          <h1>
            Practice everywhere. <em>Understand</em> it in one place.
          </h1>
          <p className="hero-lede">
            AlgoLens pulls your Codeforces, LeetCode, AtCoder, CodeChef and GitHub profiles into one dashboard, so you
            can see your ratings and solved problems without opening five tabs.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={handleDemo}>
              <Zap size={15} aria-hidden="true" />
              Try the demo account
            </button>
            <Link to="/login?mode=register" className="btn">
              Create an account
            </Link>
          </div>
        </section>

        <div className="wrap">
          <section className="panel preview-card" aria-labelledby="example-title">
            <div className="section-header" style={{ marginBottom: 12 }}>
              <h2 id="example-title">Example scoreboard</h2>
              <span className="chip">Public profiles</span>
            </div>
            <div className="table-scroll">
              <table className="standings">
                <thead>
                  <tr>
                    <th scope="col">Platform</th>
                    <th scope="col" className="hide-sm">
                      Username
                    </th>
                    <th scope="col" className="col-num">
                      Rating
                    </th>
                    <th scope="col" className="col-num">
                      Solved
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {EXAMPLE_ROWS.map((row) => (
                    <tr key={row.id}>
                      <td>
                        <span className="platform-cell">
                          <span className="platform-swatch" style={{ background: series[row.id] }} aria-hidden="true" />
                          <strong>{PLATFORMS.find((p) => p.id === row.id).name}</strong>
                        </span>
                      </td>
                      <td className="hide-sm handle">{row.handle}</td>
                      <td className="col-num rating">{row.rating}</td>
                      <td className="col-num">{row.solved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section className="landing-section wrap" aria-labelledby="features-title">
          <div className="section-intro">
            <span className="eyebrow">What you get</span>
            <h2 id="features-title">Everything you practise, in one place.</h2>
          </div>
          <ul className="feature-grid">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="panel feature-card">
                <span className="feature-icon">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap" aria-labelledby="sources-title" style={{ paddingBottom: 64 }}>
          <div className="section-intro">
            <span className="eyebrow">Data sources</span>
            <h2 id="sources-title">Where the numbers come from</h2>
          </div>
          <ul className="source-list">
            {PLATFORMS.map((platform) => (
              <li key={platform.id} title={platform.source}>
                <span className="sync-dot" style={{ background: series[platform.id] }} aria-hidden="true" />
                {platform.name}
                <span className="muted" style={{ fontWeight: 500 }}>
                  {platform.source}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap" style={{ paddingBottom: 64 }}>
          <div className="panel cta-band">
            <h2>Ready to see your progress?</h2>
            <p className="muted">The demo account loads real public profiles, so you can try everything right away.</p>
            <button type="button" className="btn btn-primary" onClick={handleDemo}>
              Enter dashboard
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="public-footer">
        <div className="wrap form-actions" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Brand tagline="" />
          <span className="muted">A React project for tracking competitive programming progress.</span>
        </div>
      </footer>
    </>
  );
}
