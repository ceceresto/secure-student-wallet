import { useEffect } from 'react';
import { preferencesActions } from '../reducers/preferencesReducer';
import { loadPreferences } from '../services/preferencesStorage';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function PreferencesProvider({ children }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    loadPreferences().then((cached) => dispatch(preferencesActions.cacheLoaded(cached)));
    dispatch(preferencesActions.fetchRequested());
  }, [dispatch]);

  return children;
}

export function usePreferences() {
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.preferences.prefs);

  const setPref = (key, value) =>
    dispatch(preferencesActions.saveRequested({ ...prefs, [key]: value }));

  return { prefs, setPref };
}