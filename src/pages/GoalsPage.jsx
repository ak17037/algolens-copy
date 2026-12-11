import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Figures, PageHeader } from '../components/PageHeader';
import FormField from '../components/FormField';
import { useUI } from '../context/contexts';
import useForm from '../hooks/useForm';
import { goalsUpdated } from '../store/goalsSlice';
import { calculateGoalProgress, getSummary } from '../utils/stats';
import { validateGoals } from '../utils/validation';
import { formatNumber } from '../utils/format';

export default function GoalsPage() {
  const dispatch = useDispatch();
  const { showToast } = useUI();
  const goals = useSelector((state) => state.goals);
  const accounts = useSelector((state) => state.platforms.accounts);
  const { totalSolved } = useMemo(() => getSummary(accounts), [accounts]);
  // The form edits a local copy; Redux is only updated when the form is valid
  const { form, field, validate } = useForm({
    targetSolved: String(goals.targetSolved),
    weeklyTarget: String(goals.weeklyTarget),
    deadline: goals.deadline
  });
  const progress = calculateGoalProgress({ solved: totalSolved, ...goals });

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate(validateGoals)) return;
    dispatch(
      goalsUpdated({
        targetSolved: Number(form.targetSolved),
        weeklyTarget: Number(form.weeklyTarget),
        deadline: form.deadline
      })
    );
    showToast('Goal saved');
  };

  let pace = `At ${goals.weeklyTarget} problems a week you'll reach your target in about ${progress.weeksAtCurrentPace} weeks.`;
  if (progress.remaining === 0) pace = 'You have reached your target. Set a higher one to keep going.';
  else if (progress.onTrack === false)
    pace = `To finish by your deadline you need ${progress.neededPerWeek} problems a week, more than your target of ${goals.weeklyTarget}.`;
  else if (progress.onTrack)
    pace = `You need ${progress.neededPerWeek} problems a week to finish by your deadline. Your weekly target covers that.`;

  return (
    <div className="page">
      <PageHeader title="Goals" description="Set a solved-problems target and see the pace you need to reach it." />

      <section className="panel section" aria-label="Progress">
        <div className="section-header">
          <h2>Progress</h2>
          <strong>
            {formatNumber(totalSolved)} / {formatNumber(goals.targetSolved)}
          </strong>
        </div>
        <div
          className="progress"
          role="progressbar"
          aria-valuenow={progress.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Goal progress"
        >
          <div style={{ width: `${progress.percent}%` }} />
        </div>
        <p>{pace}</p>
      </section>

      <Figures
        items={[
          { label: 'Solved so far', value: formatNumber(totalSolved), note: 'Codeforces, LeetCode and AtCoder' },
          { label: 'Still to solve', value: formatNumber(progress.remaining) },
          {
            label: 'Weeks left',
            value: formatNumber(progress.weeksLeft),
            note: goals.deadline ? `Deadline ${goals.deadline}` : 'No deadline set'
          },
          { label: 'Needed per week', value: formatNumber(progress.neededPerWeek) }
        ]}
      />

      <section className="panel section" aria-label="Edit goal">
        <h2>Edit goal</h2>
        <form className="form-grid narrow" onSubmit={handleSubmit} noValidate>
          <FormField label="Target problems solved" type="number" min="1" {...field('targetSolved')} />
          <FormField label="Problems per week" type="number" min="1" {...field('weeklyTarget')} />
          <FormField label="Deadline (optional)" type="date" {...field('deadline')} />
          <button type="submit" className="btn btn-primary">
            Save goal
          </button>
        </form>
      </section>
    </div>
  );
}
