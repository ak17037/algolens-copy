import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, TrendingUp, CheckCircle2, BarChart2, Award, RotateCcw } from 'lucide-react';

export default function AnalyticsPage({ profile, onNavigate }) {
  const [daysSolved, setDaysSolved] = useState([
    true, true, false, true, true, true, false,
    true, true, true, true, false, true, true
  ]);

  const toggleDay = (index) => {
    const updated = [...daysSolved];
    updated[index] = !updated[index];
    setDaysSolved(updated);
  };

  const setAllDays = (val) => {
    setDaysSolved(new Array(14).fill(val));
  };

  const calculatedConsistency = Math.round(
    (daysSolved.filter(Boolean).length / daysSolved.length) * 100
  );

  return (
    <section className="page-section" id="p3">
      <div className="wrap">
        <div className="idx">03 — ANALYTICS ENGINE</div>
        <h2 className="editorial-h2" style={{ marginTop: '10px' }}>
          Numbers become answers.
        </h2>
        <p className="editorial-lede">
          The core of AlgoLens — raw activity is processed into the metrics that actually explain progress.
        </p>

        {/* 4 Metrics Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '16px',
            marginTop: '32px'
          }}
        >
          {/* Metric 1 */}
          <div className="editorial-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--primary)', textTransform: 'uppercase', fontWeight: 700 }}>
                Growth Rate
              </div>
              <TrendingUp size={16} color="var(--primary)" />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', margin: '8px 0 6px', color: 'var(--ink)' }}>
              Week over week (+{profile?.weeklyGrowth || 18.5}%)
            </h3>
            <p style={{ color: 'var(--ink-dim)', fontSize: '0.88rem', lineHeight: 1.5 }}>
              100 solved → 120 solved reads as an active growth rate, evaluating velocity instead of static lifetime counters.
            </p>
          </div>

          {/* Metric 2 */}
          <div className="editorial-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--gold-dark)', textTransform: 'uppercase', fontWeight: 700 }}>
                Consistency
              </div>
              <CheckCircle2 size={16} color="var(--gold)" />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', margin: '8px 0 6px', color: 'var(--ink)' }}>
              Daily activity, rolled up ({profile?.consistencyRate || 80}%)
            </h3>
            <p style={{ color: 'var(--ink-dim)', fontSize: '0.88rem', lineHeight: 1.5 }}>
              Mon ✔ Tue ✔ Wed ✖ Thu ✔ Fri ✔ becomes a single, actionable discipline indicator and active {profile?.streakDays || 21}-day streak.
            </p>
          </div>

          {/* Metric 3 */}
          <div className="editorial-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--teal)', textTransform: 'uppercase', fontWeight: 700 }}>
                Topic Accuracy
              </div>
              <BarChart2 size={16} color="var(--teal)" />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', margin: '8px 0 6px', color: 'var(--ink)' }}>
              Where the gaps are
            </h3>
            <p style={{ color: 'var(--ink-dim)', fontSize: '0.88rem', lineHeight: 1.5 }}>
              Arrays: {profile?.topicMastery?.[0]?.solved || 92} solved ({profile?.topicMastery?.[0]?.accuracy || 94}%). Graphs: {profile?.topicMastery?.[3]?.solved || 14} solved ({profile?.topicMastery?.[3]?.accuracy || 40}%) — an objective comparison.
            </p>
          </div>

          {/* Metric 4 */}
          <div className="editorial-panel">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--primary)', textTransform: 'uppercase', fontWeight: 700 }}>
                Contest Analysis
              </div>
              <Award size={16} color="var(--primary)" />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.2rem', margin: '8px 0 6px', color: 'var(--ink)' }}>
              Beyond the rating line
            </h3>
            <p style={{ color: 'var(--ink-dim)', fontSize: '0.88rem', lineHeight: 1.5 }}>
              Average rank ({profile?.platforms?.leetcode?.globalRank || 'Top 8.4%'}), contest count ({profile?.platforms?.codeforces?.contestsCount || 18}), and rating ceiling ({profile?.platforms?.codeforces?.maxRating || 1310}) unified.
            </p>
          </div>
        </div>

        {/* Live Roll-Up Consistency Engine */}
        <div
          className="editorial-panel"
          style={{
            marginTop: '28px',
            borderRadius: 'var(--radius-xl)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--ink)' }}>
                Live Roll-Up Consistency Engine
              </span>
              <p className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink-dim)', marginTop: '2px' }}>
                Click any day below to toggle practice and observe live score recalculation:
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button
                onClick={() => setAllDays(true)}
                style={{
                  fontSize: '0.72rem',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--line)',
                  background: 'var(--paper-2)',
                  color: 'var(--ink)',
                  cursor: 'pointer'
                }}
              >
                All Active
              </button>
              <button
                onClick={() => setDaysSolved([true, true, false, true, true, true, false, true, true, true, true, false, true, true])}
                style={{
                  fontSize: '0.72rem',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  border: '1px solid var(--line)',
                  background: 'var(--paper-2)',
                  color: 'var(--ink-dim)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>

              <div
                style={{
                  background: 'var(--paper-2)',
                  padding: '6px 16px',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '8px',
                  border: '1px solid var(--line)'
                }}
              >
                <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--ink-dim)' }}>
                  Score:
                </span>
                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: calculatedConsistency >= 75 ? 'var(--primary)' : 'var(--gold-dark)' }}>
                  {calculatedConsistency}%
                </span>
              </div>
            </div>
          </div>

          {/* 14-Day Calendar Matrix */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(14, 1fr)',
              gap: '6px',
              marginTop: '16px'
            }}
          >
            {daysSolved.map((isSolved, i) => (
              <button
                key={i}
                onClick={() => toggleDay(i)}
                className="mono"
                style={{
                  height: '48px',
                  borderRadius: 'var(--radius-sm)',
                  border: isSolved ? '1px solid var(--primary)' : '1px solid var(--line)',
                  background: isSolved ? 'var(--primary-light)' : 'var(--paper-2)',
                  color: isSolved ? 'var(--primary)' : 'var(--ink-faint)',
                  cursor: 'pointer',
                  fontSize: '0.72rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  transition: 'all 0.15s ease'
                }}
                title={`Day ${i + 1}: ${isSolved ? 'Completed' : 'Missed'} (Click to toggle)`}
              >
                <span>D{i + 1}</span>
                <span style={{ fontWeight: 800, fontSize: '0.85rem' }}>{isSolved ? '✔' : '✖'}</span>
              </button>
            ))}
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
              onClick={() => onNavigate('p2')}
              className="editorial-button secondary"
            >
              <ArrowLeft size={14} />
              <span>Back to Current Progress</span>
            </button>
            <button
              onClick={() => onNavigate('p4')}
              className="editorial-button"
            >
              <span>Explore Goals &amp; Readiness</span>
              <ArrowRight size={14} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
