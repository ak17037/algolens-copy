import { useUI } from './useUI';
import { CHART_THEMES } from '../config/chartTheme';

// Chart colors for the current light/dark theme
export default function useChartTheme() {
  const { resolvedTheme } = useUI();
  return CHART_THEMES[resolvedTheme] ?? CHART_THEMES.light;
}
