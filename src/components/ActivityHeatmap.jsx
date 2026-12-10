import React, { memo, useMemo } from 'react';
import { activityLevel, buildCalendar, calculateStreaks } from '../utils/activity';
import { formatNumber } from '../utils/format';

const monthFormat = new Intl.DateTimeFormat('en', { month: 'short' });

/**
 * GitHub-style grid: one column per week, one cell per day, darker = more accepted submissions.
 * countsByDay: { 'YYYY-MM-DD': number }
 */
function ActivityHeatmap({ countsByDay, title = 'Activity', weeks = 52 }) {
  const columns = useMemo(() => buildCalendar(countsByDay, new Date(), weeks), [countsByDay, weeks]);
  const streaks = useMemo(() => calculateStreaks(countsByDay), [countsByDay]);

  const days = columns.flat().filter(Boolean);
  const total = days.reduce((sum, d) => sum + d.count, 0);

  // Show the month name above the first week that starts in a new month
  const monthLabels = columns.map((column, i) => {
    const first = column.find(Boolean);
    const previous = columns[i - 1]?.find(Boolean);
    if (!first) return '';
    const month = first.date.slice(5, 7);
    return !previous || previous.date.slice(5, 7) !== month
      ? monthFormat.format(new Date(`${first.date}T00:00:00`))
      : '';
  });

  return (
    <section className="panel section" aria-labelledby="activity-title">
      <div className="section-header">
        <h3 id="activity-title">{title}</h3>
        <span className="muted">
          {formatNumber(total)} accepted in the last {weeks} weeks
        </span>
      </div>

      <dl className="streaks">
        <div>
          <dt>Current streak</dt>
          <dd className="num">
            {streaks.current} {streaks.current === 1 ? 'day' : 'days'}
          </dd>
        </div>
        <div>
          <dt>Longest streak</dt>
          <dd className="num">
            {streaks.longest} {streaks.longest === 1 ? 'day' : 'days'}
          </dd>
        </div>
        <div>
          <dt>Active days (all time)</dt>
          <dd className="num">{formatNumber(streaks.activeDays)}</dd>
        </div>
      </dl>

      <div className="heatmap-scroll">
        <div className="heatmap" role="img" aria-label={`${total} accepted submissions in the last ${weeks} weeks`}>
          {columns.map((column, i) => (
            <div className="heatmap-week" key={i}>
              <span className="heatmap-month" aria-hidden="true">
                {monthLabels[i]}
              </span>
              {column.map((day, j) =>
                day ? (
                  <span
                    key={day.date}
                    className={`heatmap-cell level-${activityLevel(day.count)}`}
                    title={`${day.date}: ${day.count} accepted`}
                  />
                ) : (
                  <span key={`empty-${j}`} className="heatmap-cell is-empty" />
                )
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="heatmap-legend" aria-hidden="true">
        Less
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className={`heatmap-cell level-${level}`} />
        ))}
        More
      </div>
    </section>
  );
}

export default memo(ActivityHeatmap);
