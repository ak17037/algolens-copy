import { ApiError } from '../http';
import { fetchCodeforces } from './codeforces';
import { fetchLeetCode } from './leetcode';
import { fetchAtCoder } from './atcoder';
import { fetchCodeChef } from './codechef';
import { fetchGitHub } from './github';

const FETCHERS = {
  codeforces: fetchCodeforces,
  leetcode: fetchLeetCode,
  atcoder: fetchAtCoder,
  codechef: fetchCodeChef,
  github: fetchGitHub
};

// One entry point used by the Redux thunk: picks the right service for the platform
export async function fetchPlatformData(platformId, handle) {
  const fetcher = FETCHERS[platformId];
  if (!fetcher) throw new ApiError(`Unsupported platform: ${platformId}`);
  return fetcher(handle.trim());
}
