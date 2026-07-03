import {PayloadAction, createSlice} from '@reduxjs/toolkit';
import {baseApi} from '../../shell/api';

export const exploreApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getAgePrediction: builder.query<{name: string; age: number | null; count: number}, string>({
      query: name => `https://api.agify.io?name=${encodeURIComponent(name.trim())}`,
      providesTags: ['Explore'],
    }),
  }),
  overrideExisting: true,
});

export const {useGetAgePredictionQuery} = exploreApi;

interface ExploreState {
  counter: number;
  name: string;
}

const initialState: ExploreState = {counter: 0, name: 'michael'};

export const exploreSlice = createSlice({
  name: 'explore',
  initialState,
  reducers: {
    increment(state) { state.counter += 1; },
    decrement(state) { state.counter -= 1; },
    setName(state, action: PayloadAction<string>) { state.name = action.payload; },
  },
});

export const {increment: exploreIncrement, decrement: exploreDecrement, setName} = exploreSlice.actions;
export const incrementCounter = exploreSlice.actions.increment;
export const decrementCounter = exploreSlice.actions.decrement;
