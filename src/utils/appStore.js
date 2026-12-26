import { configureStore } from '@reduxjs/toolkit';
import inputReducer from './inputSlice';

const RECENT_KEY = 'trainradar-recent';

const loadRecent = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(saved) && saved.every((s) => s?.name && s?.crs)
      ? saved
      : [];
  } catch {
    return [];
  }
};

const appStore = configureStore({
  reducer: {
    input: inputReducer,
  },
  preloadedState: { input: { recentlySelected: loadRecent() } },
});

appStore.subscribe(() => {
  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(appStore.getState().input.recentlySelected)
    );
  } catch {
    // Storage is blocked. Recent stations still work until the tab closes.
  }
});

export default appStore;
