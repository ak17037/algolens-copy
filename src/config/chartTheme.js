// Chart colors for each theme. The five platform hues were checked with a
// colour-blindness validator, so neighbouring series stay distinguishable.
export const CHART_THEMES = {
  light: {
    series: {
      codeforces: '#257de0',
      leetcode: '#f47230',
      atcoder: '#00b894',
      codechef: '#6a4ce2',
      github: '#ee7fac'
    },
    // LeetCode easy / medium / hard
    difficulty: { easy: '#00b894', medium: '#f2a600', hard: '#6a4ce2' },
    grid: '#e3e8ee',
    axis: '#6b7684',
    text: '#17202b',
    surface: '#ffffff'
  },
  dark: {
    series: {
      codeforces: '#338ced',
      leetcode: '#e76624',
      atcoder: '#00a888',
      codechef: '#9887ef',
      github: '#e24d8b'
    },
    difficulty: { easy: '#00a888', medium: '#d28e05', hard: '#9887ef' },
    grid: '#2a3542',
    axis: '#8f9baa',
    text: '#e7edf3',
    surface: '#161e27'
  }
};
