import { createSlice } from '@reduxjs/toolkit';
import { baseApi } from '../../shell/api';

export const homeApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getCatFact: builder.query<{ fact: string }, void>({
      query: () => 'https://meowfacts.herokuapp.com/',
      transformResponse: (response: { data: string[] }) => ({
        fact: response.data[0],
      }),
      providesTags: ['Home'],
    }),
  }),
  overrideExisting: true,
});

export const { useGetCatFactQuery } = homeApi;

interface HomeState {
  counter: number;
}

const initialState: HomeState = { counter: 0 };

export const homeSlice = createSlice({
  name: 'home',
  initialState,
  reducers: {
    increment(state) {
      state.counter += 1;
    },
    decrement(state) {
      state.counter -= 1;
    },
  },
});

export const { increment, decrement } = homeSlice.actions;
export const incrementCounter = homeSlice.actions.increment;
export const decrementCounter = homeSlice.actions.decrement;
