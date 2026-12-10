import { capitalize, formatNumber } from './format';

// A short "rank" description for each platform, shown next to the rating
export function getRankLabel(platformId, data) {
  if (!data) return '';
  switch (platformId) {
    case 'codeforces':
      return capitalize(data.rank);
    case 'leetcode':
      return data.rank ?? 'No contests yet';
    case 'codechef':
      return data.rank ?? '';
    case 'atcoder':
      return `#${formatNumber(data.acceptedRank)} by problems solved`;
    case 'github':
      return `${formatNumber(data.followers)} followers`;
    default:
      return '';
  }
}
