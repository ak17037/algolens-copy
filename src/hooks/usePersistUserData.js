import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from './useAuth';
import { loadUserData, saveUserData } from '../store/persistence';
import { userDataLoaded } from '../store/userDataActions';
import { selectAccounts } from '../store/platformsSlice';
import { selectGoals } from '../store/goalsSlice';
import { selectLogEntries } from '../store/practiceLogSlice';

/**
 * Connects Redux to (encrypted) localStorage for the logged-in profile:
 * 1. after login, decrypt that profile's saved platforms, goals and practice log into Redux
 * 2. whenever they change, encrypt and save them again
 * Returns true once the profile's data is loaded.
 */
export default function usePersistUserData() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const ownerId = useSelector((state) => state.platforms.ownerId);
  const accounts = useSelector(selectAccounts);
  const goals = useSelector(selectGoals);
  const practiceLog = useSelector(selectLogEntries);

  const userId = user?.userId ?? null;
  const dataKey = user?.dataKey ?? null;
  const isLoaded = userId !== null && ownerId === userId;

  // Encryption is async: chain the saves so an older save can never finish after a newer one
  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    if (!userId || ownerId === userId) return undefined;
    let cancelled = false;
    loadUserData(userId, dataKey).then((data) => {
      if (!cancelled) dispatch(userDataLoaded({ userId, data }));
    });
    return () => {
      cancelled = true;
    };
  }, [userId, dataKey, ownerId, dispatch]);

  useEffect(() => {
    if (!isLoaded) return;
    const snapshot = { accounts, goals, practiceLog };
    saveQueue.current = saveQueue.current.then(() => saveUserData(userId, dataKey, snapshot));
  }, [isLoaded, userId, dataKey, accounts, goals, practiceLog]);

  return isLoaded;
}
