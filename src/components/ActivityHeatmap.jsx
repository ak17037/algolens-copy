import React, { useMemo } from 'react';
import { activityLevel, buildCalendar, calculateStreaks } from '../utils/stats';

// GitHub-style grid: one column per week, one square per day, darker = more accepted submissions.
// compact = smaller version for the dashboard (26 weeks, no streak numbers, no panel around it)
export default function ActivityHeatmap({ countsByDay, title, compact = false }) {
  const weekCount = compact ? 26 : 52;
  // useMemo: the calendar is only rebuilt when the data changes
  const weeks = useMemo(() => buildCalendar(countsByDay, new Date(), weekCount), [countsByDay, weekCount]);
  const streaks = useMemo(() => calculateStreaks(countsByDay), [countsByDay]);
  const total = weeks.flat().reduce((sum, day) => sum + (day ? day.count : 0), 0);

  const grid = (
    <div
      className={compact ? 'heatmap heatmap-fit' : 'heatmap'}
      role="img"
      aria-label={`${total} accepted submissions in the last ${weekCount} weeks`}
    >
      {weeks.map((week, i) => (
        <div className="heatmap-week" key={i}>
          {week.map((day, j) => (
            <span
              key={j}
              className={`cell level-${day ? activityLevel(day.count) : 'none'}`}
              title={day ? `${day.date}: ${day.count} accepted` : undefined}
            />
          ))}
        </div>
      ))}
    </div>
  );

  if (compact) return grid;

  return (
    <section className="panel section" aria-label={title}>
      <div className="section-header">
        <h3>{title}</h3>
        <span className="muted">{total} accepted in the last 52 weeks</span>
      </div>
      <dl className="streaks">
        <div>
          <dt>Current streak</dt>
          <dd>{streaks.current} days</dd>
        </div>
        <div>
          <dt>Longest streak</dt>
          <dd>{streaks.longest} days</dd>
        </div>
        <div>
          <dt>Active days (all time)</dt>
          <dd>{streaks.activeDays}</dd>
        </div>
      </dl>
      {grid}
    </section>
  );
}
