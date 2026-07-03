import {createSlice} from '@reduxjs/toolkit';
import {baseApi} from '../../shell/api';

export const settingsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getRandomFact: builder.query<{id: string; text: string; source: string}, void>({
      query: () => 'https://uselessfacts.jsph.pl/api/v2/facts/random?language=en',
      providesTags: ['Settings'],
    }),
  }),
  overrideExisting: true,
});

export const {useGetRandomFactQuery} = settingsApi;

interface SettingsState {
  counter: number;
}

const initialState: SettingsState = {counter: 0};

export const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    increment(state) { state.counter += 1; },
    decrement(state) { state.counter -= 1; },
  },
});

export const {increment: settingsIncrement, decrement: settingsDecrement} = settingsSlice.actions;
export const incrementCounter = settingsSlice.actions.increment;
export const decrementCounter = settingsSlice.actions.decrement;
