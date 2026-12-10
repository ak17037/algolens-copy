import React, { memo, useMemo } from 'react';
import { activityLevel, buildCalendar, calculateStreaks } from '../utils/stats';

// GitHub-style grid: one column per week, one square per day, darker = more accepted submissions
function ActivityHeatmap({ countsByDay, title }) {
  // useMemo: building 364 days is only redone when the data changes
  const weeks = useMemo(() => buildCalendar(countsByDay), [countsByDay]);
  const streaks = useMemo(() => calculateStreaks(countsByDay), [countsByDay]);
  const total = weeks.flat().reduce((sum, day) => sum + (day?.count ?? 0), 0);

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
      <div className="heatmap" role="img" aria-label={`${total} accepted submissions in the last 52 weeks`}>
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
    </section>
  );
}

export default memo(ActivityHeatmap);
