import { createSlice } from '@reduxjs/toolkit';
const inputSlice = createSlice({
  name: 'input_slice',
  initialState: {
    selectedStation: null,
    inputValue: '',
    open: false,
    recentlySelected: [],
    popularStations: [],
  },
  reducers: {
    setSelectedStation: (state, action) => {
      state.selectedStation = action.payload;
    },
    setInputValue: (state, action) => {
      state.inputValue = action.payload;
      state.open = action.payload ? true : false;
    },
    setOpen: (state, action) => {
      state.open = action.payload;
    },
    setRecentlySelected: (state, action) => {
      const newStation = action.payload;
      // Remove duplicate if exists (by crs code)
      state.recentlySelected = state.recentlySelected.filter(
        (station) => station.crs !== newStation.crs
      );
      // Add to front of array
      state.recentlySelected.unshift(newStation);
      // Keep only 5 most recent
      if (state.recentlySelected.length > 5) {
        state.recentlySelected = state.recentlySelected.slice(0, 5);
      }
    },
    setPopularStations: (state, action) => {
      state.popularStations = action.payload;
    },
  },
});
export const {
  setSelectedStation,
  setInputValue,
  setOpen,
  setPopularStations,
  setRecentlySelected,
} = inputSlice.actions;
export default inputSlice.reducer;
