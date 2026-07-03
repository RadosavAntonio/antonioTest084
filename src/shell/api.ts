import {createApi} from '@reduxjs/toolkit/query/react';
import type {BaseQueryFn} from '@reduxjs/toolkit/query';

// Custom baseQuery that calls fetch directly with absolute URLs.
// fetchBaseQuery uses new URL(url, baseUrl) which can fail in React Native
// when there's no DOM context.
const rawFetchBaseQuery: BaseQueryFn<string, unknown, {status: number; data: unknown}> =
  async (url) => {
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) {
        return {error: {status: response.status, data}};
      }
      return {data};
    } catch (error: any) {
      return {error: {status: 0, data: error.message ?? 'Network error'}};
    }
  };

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: rawFetchBaseQuery,
  tagTypes: ['Home', 'Explore', 'Settings'],
  endpoints: () => ({}),
});
