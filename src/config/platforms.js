// Metadata for every supported platform. Colors live in config/chartTheme.js.
export const PLATFORMS = [
  {
    id: 'codeforces',
    name: 'Codeforces',
    sampleHandle: 'tourist',
    source: 'Official Codeforces API',
    profileUrl: (handle) => `https://codeforces.com/profile/${handle}`
  },
  {
    id: 'leetcode',
    name: 'LeetCode',
    sampleHandle: 'lee215',
    source: 'alfa-leetcode-api (community API)',
    profileUrl: (handle) => `https://leetcode.com/u/${handle}`
  },
  {
    id: 'atcoder',
    name: 'AtCoder',
    sampleHandle: 'chokudai',
    source: 'AtCoder Problems API (community API)',
    profileUrl: (handle) => `https://atcoder.jp/users/${handle}`
  },
  {
    id: 'codechef',
    name: 'CodeChef',
    sampleHandle: 'gennady.korotkevich',
    source: 'codechef-api (community API)',
    profileUrl: (handle) => `https://www.codechef.com/users/${handle}`
  },
  {
    id: 'github',
    name: 'GitHub',
    sampleHandle: 'torvalds',
    source: 'Official GitHub API',
    profileUrl: (handle) => `https://github.com/${handle}`
  }
];

export const PLATFORM_IDS = PLATFORMS.map((p) => p.id);

export function getPlatform(id) {
  return PLATFORMS.find((p) => p.id === id) ?? null;
}
