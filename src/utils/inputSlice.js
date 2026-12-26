import { createSlice } from '@reduxjs/toolkit';

const MAX_RECENT = 5;

const inputSlice = createSlice({
  name: 'input_slice',
  initialState: {
    recentlySelected: [],
  },
  reducers: {
    addRecentStation: (state, action) => {
      const { name, crs } = action.payload;
      state.recentlySelected = [
        { name, crs },
        ...state.recentlySelected.filter((station) => station.crs !== crs),
      ].slice(0, MAX_RECENT);
    },
  },
});

export const { addRecentStation } = inputSlice.actions;
export default inputSlice.reducer;
