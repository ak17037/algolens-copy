import React, { useState } from 'react';
import { convertScore, DIFFICULTY_TIERS } from '../data/conversionMap';
import { Calculator, ArrowRight, ArrowLeft, Sparkles, Layers } from 'lucide-react';

export default function ProblemPage({ profile, onNavigate }) {
  const [inputPlatform, setInputPlatform] = useState('leetcode_rating');
  const [inputValue, setInputValue] = useState(profile?.platforms?.leetcode?.contestRating || 1650);

  const converted = convertScore(inputPlatform, inputValue);

  const handleUseProfileScore = (platformKey) => {
    if (platformKey === 'leetcode') {
      setInputPlatform('leetcode_rating');
      setInputValue(profile?.platforms?.leetcode?.contestRating || 1715);
    } else {
      setInputPlatform('codeforces_rating');
      setInputValue(profile?.platforms?.codeforces?.rating || 1250);
    }
  };

  return (
    <section className="page-section" id="p2">
      <div className="wrap">
        <div className="idx">02 — CURRENT PROGRESS</div>
        <h2 className="editorial-h2" style={{ marginTop: '10px' }}>
          Four platforms, four different languages for the same skill.
        </h2>
        <p className="editorial-lede">
          LeetCode counts problems. Codeforces counts rating. CodeChef counts stars. None of them agree on what "good" looks like — so the one question every student asks, <i style={{ color: 'var(--primary)' }}>am I improving?</i>, has nowhere to be answered.
        </p>

        {/* Platform Disparity List */}
        <div
          style={{
            marginTop: '32px',
            background: 'var(--panel)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: '0 4px 16px -2px rgba(15, 23, 42, 0.04)'
          }}
        >
          {[
            {
              name: 'LeetCode',
              desc: 'Problem-count driven, split by Easy / Medium / Hard with contest Elo',
              metric: `${profile?.platforms?.leetcode?.solved || 210} solved (${profile?.platforms?.leetcode?.contestRating || 1715} Elo)`,
              color: 'var(--primary)'
            },
            {
              name: 'Codeforces',
              desc: 'Numeric rating from contest performance & penalties (Elo system)',
              metric: `${profile?.platforms?.codeforces?.rating || 1250} rating (${profile?.platforms?.codeforces?.rankTier || 'Pupil'})`,
              color: 'var(--gold)'
            },
            {
              name: 'CodeChef',
              desc: 'Star ranking tier tied to Division contest performance & global rank',
              metric: `${profile?.platforms?.codechef?.stars || '3★'} (${profile?.platforms?.codechef?.rating || 1620} rating)`,
              color: 'var(--teal)'
            },
            {
              name: 'GeeksforGeeks',
              desc: 'Composite practice score & Problem-of-the-Day streaks',
              metric: `${profile?.platforms?.gfg?.score || 450} score (${profile?.platforms?.gfg?.problemsSolved || 110} solved)`,
              color: 'var(--ink)'
            }
          ].map((plat, idx) => (
            <div
              key={plat.name}
              style={{
                display: 'grid',
                gridTemplateColumns: '160px 1fr 220px',
                alignItems: 'center',
                gap: '20px',
                padding: '18px 24px',
                borderBottom: idx < 3 ? '1px solid var(--line)' : 'none',
                background: idx % 2 === 0 ? 'var(--panel)' : 'var(--paper-2)',
                transition: 'background 0.15s ease'
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--ink)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: plat.color }} />
                {plat.name}
              </div>
              <div style={{ color: 'var(--ink-dim)', fontSize: '0.9rem' }}>
                {plat.desc}
              </div>
              <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--primary)', textAlign: 'right', fontWeight: 600 }}>
                {plat.metric}
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Cross-Platform Translator */}
        <div
          className="editorial-panel"
          style={{
            marginTop: '32px',
            background: 'var(--panel)',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calculator size={18} color="var(--primary)" />
              <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--ink)' }}>
                Live Difficulty &amp; Rating Translator
              </span>
            </div>
            <div className="editorial-badge gold">
              Cross-Platform Normalization
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '28px', marginTop: '20px', alignItems: 'center' }}>
            {/* Input Controls */}
            <div>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => {
                    setInputPlatform('leetcode_rating');
                    setInputValue(profile?.platforms?.leetcode?.contestRating || 1650);
                  }}
                  style={{
                    fontSize: '0.74rem',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--line)',
                    background: inputPlatform === 'leetcode_rating' ? 'var(--primary)' : 'var(--paper-2)',
                    color: inputPlatform === 'leetcode_rating' ? '#fff' : 'var(--ink)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    transition: 'all 0.15s ease'
                  }}
                >
                  LeetCode Rating
                </button>
                <button
                  onClick={() => {
                    setInputPlatform('codeforces_rating');
                    setInputValue(profile?.platforms?.codeforces?.rating || 1300);
                  }}
                  style={{
                    fontSize: '0.74rem',
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px solid var(--line)',
                    background: inputPlatform === 'codeforces_rating' ? 'var(--primary)' : 'var(--paper-2)',
                    color: inputPlatform === 'codeforces_rating' ? '#fff' : 'var(--ink)',
                    cursor: 'pointer',
                    fontWeight: 600,
                    transition: 'all 0.15s ease'
                  }}
                >
                  Codeforces Elo
                </button>
                <button
                  onClick={() => handleUseProfileScore(inputPlatform === 'leetcode_rating' ? 'leetcode' : 'codeforces')}
                  style={{
                    fontSize: '0.74rem',
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-full)',
                    border: '1px dashed var(--line-strong)',
                    background: 'var(--paper)',
                    color: 'var(--ink-dim)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="Load current user's rating"
                >
                  <Sparkles size={12} color="var(--primary)" />
                  <span>Use User Score</span>
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-dim)' }}>
                  Input Rating:
                </span>
                <span style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary)' }}>
                  {inputValue}
                </span>
              </div>

              <input
                type="range"
                min={inputPlatform === 'leetcode_rating' ? 1200 : 800}
                max={inputPlatform === 'leetcode_rating' ? 2400 : 2200}
                step="25"
                value={inputValue}
                onChange={(e) => setInputValue(Number(e.target.value))}
                style={{ marginTop: '8px' }}
              />

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }} className="mono">
                <span style={{ fontSize: '0.66rem', color: 'var(--ink-faint)' }}>
                  Min: {inputPlatform === 'leetcode_rating' ? '1200' : '800'}
                </span>
                <span style={{ fontSize: '0.66rem', color: 'var(--ink-faint)' }}>
                  Max: {inputPlatform === 'leetcode_rating' ? '2400' : '2200'}
                </span>
              </div>
            </div>

            {/* Live Translations Result Box */}
            <div
              style={{
                background: 'var(--paper-2)',
                padding: '20px',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--line)',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '14px'
              }}
            >
              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-faint)' }}>
                  {inputPlatform === 'leetcode_rating' ? 'Codeforces Elo' : 'LeetCode Equiv'}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--ink)', marginTop: '2px' }}>
                  {inputPlatform === 'leetcode_rating' ? converted.cfRating : converted.lcRating}
                </div>
                <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--gold-dark)', fontWeight: 600 }}>
                  {inputPlatform === 'leetcode_rating'
                    ? (converted.cfRating > 1400 ? 'Specialist' : 'Pupil')
                    : 'Contest Rating'}
                </div>
              </div>

              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-faint)' }}>
                  CodeChef Star
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--teal)', marginTop: '2px' }}>
                  {converted.ccStars}
                </div>
                <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--ink-dim)' }}>
                  ~{converted.ccRating} rating
                </div>
              </div>

              <div>
                <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--ink-faint)' }}>
                  Difficulty Tier
                </div>
                <div style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--ink)', marginTop: '4px' }}>
                  {converted.equivTier}
                </div>
                <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--primary)' }}>
                  GFG: ~{converted.gfgScore} pts
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Difficulty Tiers Matrix */}
        <div
          className="editorial-panel"
          style={{
            marginTop: '32px',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Layers size={18} color="var(--primary)" />
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--ink)' }}>
              Cross-Platform Difficulty Benchmark Matrix
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--line)', background: 'var(--paper-2)' }}>
                  <th className="mono" style={{ padding: '10px 14px', fontSize: '0.74rem', color: 'var(--ink)' }}>Tier</th>
                  <th className="mono" style={{ padding: '10px 14px', fontSize: '0.74rem', color: 'var(--ink)' }}>LeetCode</th>
                  <th className="mono" style={{ padding: '10px 14px', fontSize: '0.74rem', color: 'var(--ink)' }}>Codeforces</th>
                  <th className="mono" style={{ padding: '10px 14px', fontSize: '0.74rem', color: 'var(--ink)' }}>CodeChef</th>
                  <th className="mono" style={{ padding: '10px 14px', fontSize: '0.74rem', color: 'var(--ink)' }}>Skills Covered</th>
                </tr>
              </thead>
              <tbody>
                {DIFFICULTY_TIERS.map((tier, idx) => (
                  <tr
                    key={tier.tier}
                    style={{
                      borderBottom: '1px solid var(--line)',
                      background: idx % 2 === 0 ? 'var(--panel)' : 'var(--paper-2)'
                    }}
                  >
                    <td style={{ padding: '12px 14px', fontWeight: 700, fontSize: '0.85rem', color: 'var(--primary)' }}>
                      {tier.tier}
                    </td>
                    <td className="mono" style={{ padding: '12px 14px', fontSize: '0.75rem', color: 'var(--ink-dim)' }}>
                      {tier.leetcode}
                    </td>
                    <td className="mono" style={{ padding: '12px 14px', fontSize: '0.75rem', color: 'var(--ink-dim)' }}>
                      {tier.codeforces}
                    </td>
                    <td className="mono" style={{ padding: '12px 14px', fontSize: '0.75rem', color: 'var(--teal)' }}>
                      {tier.codechef}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: '0.82rem', color: 'var(--ink-dim)' }}>
                      {tier.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Navigation CTA */}
        {onNavigate && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '36px',
              paddingTop: '20px',
              borderTop: '1px solid var(--line)',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <button
              onClick={() => onNavigate('p1')}
              className="editorial-button secondary"
            >
              <ArrowLeft size={14} />
              <span>Back to Overview</span>
            </button>
            <button
              onClick={() => onNavigate('p3')}
              className="editorial-button"
            >
              <span>Explore Analytics Engine</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
