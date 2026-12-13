import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../context/contexts';
import { loadProfileData, saveProfileData } from '../services/auth';
import { userDataLoaded } from '../store/userDataActions';

// Connects Redux to encrypted localStorage for the logged-in profile:
// 1. after login, decrypt the saved platforms, goals and practice log into Redux
// 2. whenever they change, encrypt and save them again
// Returns true once the data is loaded.
export default function usePersistUserData() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { ownerId, accounts } = useSelector((state) => state.platforms);
  const goals = useSelector((state) => state.goals);
  const practiceLog = useSelector((state) => state.practiceLog.entries);
  const isLoaded = Boolean(user) && ownerId === user.userId;
  const saveQueue = useRef(Promise.resolve()); // saves run one after another, never out of order

  useEffect(() => {
    if (!user || ownerId === user.userId) return undefined;
    let cancelled = false;
    loadProfileData(user.userId, user.dataKey)
      .catch(() => null)
      .then((data) => {
        if (!cancelled) dispatch(userDataLoaded({ userId: user.userId, data }));
      });
    return () => {
      cancelled = true;
    };
  }, [user, ownerId, dispatch]);

  useEffect(() => {
    if (!isLoaded) return;
    const snapshot = { accounts, goals, practiceLog };
    saveQueue.current = saveQueue.current
      .then(() => saveProfileData(user.userId, user.dataKey, snapshot))
      .catch(() => {});
  }, [isLoaded, user, accounts, goals, practiceLog]);

  return isLoaded;
}
