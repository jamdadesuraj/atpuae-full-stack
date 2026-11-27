import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface ILeaders {
  img: string
  fullName: ILocalizedText
  designation: ILocalizedText
  shortDescription: ILocalizedText
}

export interface ILeadershipTeam {
  _id: string
  heading: ILocalizedText
  backgroundText: ILocalizedText
  desc: ILocalizedText
  leaders: ILeaders[]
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

const URL = '/leadership-team'

export const leadershipTeamApi = createApi({
  reducerPath: 'leadershipTeamApi',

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

  tagTypes: ['leadershipTeam'],

  endpoints: (builder) => ({
    getLeadershipTeam: builder.query<ILeadershipTeam[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<ILeadershipTeam[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: 'leadershipTeam' as const,
                id: _id,
              })),
              { type: 'leadershipTeam' as const, id: 'LIST' },
            ]
          : [{ type: 'leadershipTeam' as const, id: 'LIST' }],
    }),

    createLeadershipTeam: builder.mutation<ILeadershipTeam, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<ILeadershipTeam>) => response.data,
      invalidatesTags: [{ type: 'leadershipTeam', id: 'LIST' }],
    }),

    updateLeadershipTeam: builder.mutation<ILeadershipTeam, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<ILeadershipTeam>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'leadershipTeam', id },
        { type: 'leadershipTeam', id: 'LIST' },
      ],
    }),

    deleteLeadershipTeam: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'leadershipTeam', id },
        { type: 'leadershipTeam', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetLeadershipTeamQuery, useCreateLeadershipTeamMutation, useUpdateLeadershipTeamMutation, useDeleteLeadershipTeamMutation } =
  leadershipTeamApi
