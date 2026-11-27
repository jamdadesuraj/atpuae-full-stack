import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export type DeveloperStatus = 'active' | 'inactive'

export interface IDeveloper {
  _id: string
  developerName: ILocalizedText
  shortDesc: ILocalizedText
  img?: string // image URL
  status: DeveloperStatus
  createdAt: string
  updatedAt: string
}

interface DeveloperResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

// must match the path where developerRouter is mounted on the backend
const URL = '/developers'

export const developerApi = createApi({
  reducerPath: 'developerApi',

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

  tagTypes: ['Developer'],

  endpoints: (builder) => ({
    // list (optionally filter by status)
    getDevelopers: builder.query<IDeveloper[], { status?: DeveloperStatus } | void>({
      query: (args) => ({
        url: URL,
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),
      transformResponse: (response: DeveloperResponse<IDeveloper[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Developer' as const, id: _id })), { type: 'Developer' as const, id: 'LIST' }]
          : [{ type: 'Developer' as const, id: 'LIST' }],
    }),

    // single
    getDeveloperById: builder.query<IDeveloper, string>({
      query: (id) => `${URL}/${id}`,
      transformResponse: (response: DeveloperResponse<IDeveloper>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Developer', id }],
    }),

    // create
    createDeveloper: builder.mutation<IDeveloper, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: DeveloperResponse<IDeveloper>) => response.data,
      invalidatesTags: [{ type: 'Developer', id: 'LIST' }],
    }),

    // update
    updateDeveloper: builder.mutation<IDeveloper, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: DeveloperResponse<IDeveloper>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Developer', id },
        { type: 'Developer', id: 'LIST' },
      ],
    }),

    // delete
    deleteDeveloper: builder.mutation<IDeveloper, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: DeveloperResponse<IDeveloper>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Developer', id },
        { type: 'Developer', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetDevelopersQuery, useGetDeveloperByIdQuery, useCreateDeveloperMutation, useUpdateDeveloperMutation, useDeleteDeveloperMutation } =
  developerApi
