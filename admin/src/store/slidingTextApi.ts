import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface ISlidingText {
  _id: string
  values: ILocalizedText[]
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

// must match the path where slidingTextRouter is mounted on the backend
const URL = '/sliding-text'

export const slidingTextApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: 'slidingTextApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }
      return headers
    },
  }),

  tagTypes: ['SlidingText'],

  endpoints: (builder) => ({
    // list (don't pass lang in the admin panel, you need both en and ar)
    // the page uses the first document: list[0].values
    getSlidingText: builder.query<ISlidingText[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<ISlidingText[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'SlidingText' as const, id: _id })), { type: 'SlidingText' as const, id: 'LIST' }]
          : [{ type: 'SlidingText' as const, id: 'LIST' }],
    }),

    // create (FormData: values[0][en], values[0][ar], values[1][en], values[1][ar], ...)
    createSlidingText: builder.mutation<ISlidingText, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<ISlidingText>) => response.data,
      invalidatesTags: [{ type: 'SlidingText', id: 'LIST' }],
    }),

    // update (FormData: same values[i][en] / values[i][ar] fields, replaces the whole array)
    updateSlidingText: builder.mutation<ISlidingText, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<ISlidingText>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'SlidingText', id },
        { type: 'SlidingText', id: 'LIST' },
      ],
    }),

    // soft delete (backend sets isDeleted = true, returns only a message)
    deleteSlidingText: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'SlidingText', id },
        { type: 'SlidingText', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetSlidingTextQuery, useCreateSlidingTextMutation, useUpdateSlidingTextMutation, useDeleteSlidingTextMutation } = slidingTextApi
