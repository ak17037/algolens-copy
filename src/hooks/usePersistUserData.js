import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from './useAuth';
import { loadUserData, saveUserData } from '../store/persistence';
import { userDataLoaded } from '../store/userDataActions';
import { selectAccounts } from '../store/platformsSlice';
import { selectGoals } from '../store/goalsSlice';
import { selectLogEntries } from '../store/practiceLogSlice';

/**
 * Connects Redux to localStorage for the logged-in user:
 * 1. after login, load that user's saved platforms, goals and practice log into Redux
 * 2. whenever they change, save them again
 * Returns true once the user's data is loaded.
 */
export default function usePersistUserData() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const ownerId = useSelector((state) => state.platforms.ownerId);
  const accounts = useSelector(selectAccounts);
  const goals = useSelector(selectGoals);
  const practiceLog = useSelector(selectLogEntries);

  const userId = user?.userId ?? null;
  const isLoaded = userId !== null && ownerId === userId;

  useEffect(() => {
    if (userId && ownerId !== userId) {
      dispatch(userDataLoaded({ userId, data: loadUserData(userId) }));
    }
  }, [userId, ownerId, dispatch]);

  useEffect(() => {
    if (isLoaded) saveUserData(userId, { accounts, goals, practiceLog });
  }, [isLoaded, userId, accounts, goals, practiceLog]);

  return isLoaded;
}
