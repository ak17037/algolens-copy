import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PageHeader from '../components/PageHeader';
import Figures from '../components/Figures';
import FormField from '../components/FormField';
import StatusMessage from '../components/StatusMessage';
import { goalsUpdated, selectGoals } from '../store/goalsSlice';
import { selectSummary } from '../store/platformsSlice';
import { useUI } from '../hooks/useUI';
import { calculateGoalProgress } from '../utils/goals';
import { hasErrors, validateGoals } from '../utils/validation';
import { formatNumber } from '../utils/format';

export default function GoalsPage() {
  const dispatch = useDispatch();
  const { showToast } = useUI();
  const goals = useSelector(selectGoals);
  const { totalSolved } = useSelector(selectSummary);

  // The form edits a local copy; Redux is only updated when the form is valid and saved
  const [form, setForm] = useState({
    targetSolved: String(goals.targetSolved),
    weeklyTarget: String(goals.weeklyTarget),
    deadline: goals.deadline
  });
  const [errors, setErrors] = useState({});

  const progress = calculateGoalProgress({ solved: totalSolved, ...goals });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateGoals(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    dispatch(
      goalsUpdated({
        targetSolved: Number(form.targetSolved),
        weeklyTarget: Number(form.weeklyTarget),
        deadline: form.deadline
      })
    );
    showToast('Goal saved');
  };

  let paceMessage = `At ${goals.weeklyTarget} problems a week you'll reach your target in about ${formatNumber(progress.weeksAtCurrentPace)} weeks.`;
  if (progress.remaining === 0) paceMessage = 'You have reached your target. Set a higher one to keep going.';
  else if (progress.onTrack === false)
    paceMessage = `To finish by your deadline you need ${progress.neededPerWeek} problems a week, more than your weekly target of ${goals.weeklyTarget}.`;
  else if (progress.onTrack === true)
    paceMessage = `You need ${progress.neededPerWeek} problems a week to finish by your deadline. Your weekly target covers that.`;

  return (
    <div className="page">
      <PageHeader title="Goals" description="Set a solved-problems target and see the pace you need to reach it." />

      <section className="panel section" aria-labelledby="progress-title">
        <div className="section-header">
          <h2 id="progress-title">Progress</h2>
          <strong className="num">
            {formatNumber(totalSolved)} / {formatNumber(goals.targetSolved)}
          </strong>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress.percent}
          aria-label="Goal progress"
        >
          <div className="progress-bar" style={{ width: `${progress.percent}%` }} />
        </div>
        <p>{paceMessage}</p>
      </section>

      <Figures
        items={[
          { label: 'Solved so far', value: formatNumber(totalSolved), note: 'Codeforces, LeetCode and AtCoder' },
          { label: 'Still to solve', value: formatNumber(progress.remaining) },
          {
            label: 'Weeks left',
            value: progress.weeksLeft === null ? '—' : formatNumber(progress.weeksLeft),
            note: goals.deadline ? `Deadline ${goals.deadline}` : 'No deadline set'
          },
          {
            label: 'Needed per week',
            value: progress.neededPerWeek === null ? '—' : formatNumber(progress.neededPerWeek)
          }
        ]}
      />

      {totalSolved === 0 && (
        <StatusMessage
          title="No solved problems counted yet"
          message="Connect Codeforces, LeetCode or AtCoder on the Platforms page to track progress."
        />
      )}

      <section className="panel section" aria-labelledby="goal-form-title">
        <h2 id="goal-form-title">Edit goal</h2>
        <form className="form-grid" onSubmit={handleSubmit} noValidate style={{ maxWidth: 420 }}>
          <FormField
            label="Target problems solved"
            name="targetSolved"
            type="number"
            min="1"
            inputMode="numeric"
            value={form.targetSolved}
            onChange={handleChange}
            error={errors.targetSolved}
          />
          <FormField
            label="Problems per week"
            name="weeklyTarget"
            type="number"
            min="1"
            inputMode="numeric"
            value={form.weeklyTarget}
            onChange={handleChange}
            error={errors.weeklyTarget}
          />
          <FormField
            label="Deadline (optional)"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
            error={errors.deadline}
          />
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Save goal
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
