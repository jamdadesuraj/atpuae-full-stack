import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface IOurTeam {
  _id: string
  img: string
  name: ILocalizedText
  designation: ILocalizedText
  shortDesc: ILocalizedText
  isDeleted: boolean
  // the backend's toJSON turns these into formatted strings (en-IN, Asia/Kolkata)
  createdAt: string
  updatedAt: string
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

// must match the path where ourTeamRouter is mounted on the backend
const URL = '/our-team'

export const ourTeamApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: 'ourTeamApi',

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

  tagTypes: ['ourTeam'],

  endpoints: (builder) => ({
    // list of all team members, oldest first (don't pass lang in the admin panel,
    // you need both en and ar)
    getOurTeam: builder.query<IOurTeam[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<IOurTeam[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: 'ourTeam' as const,
                id: _id,
              })),
              { type: 'ourTeam' as const, id: 'LIST' },
            ]
          : [{ type: 'ourTeam' as const, id: 'LIST' }],
    }),

    // create one member (FormData: name[en], name[ar], designation[en], designation[ar],
    // shortDesc[en], shortDesc[ar], plus the file img, required)
    createOurTeam: builder.mutation<IOurTeam, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<IOurTeam>) => response.data,
      invalidatesTags: [{ type: 'ourTeam', id: 'LIST' }],
    }),

    // update one member (FormData: any of the same fields; a field that is sent needs
    // both en and ar, img only if a new file is chosen)
    updateOurTeam: builder.mutation<IOurTeam, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IOurTeam>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'ourTeam', id },
        { type: 'ourTeam', id: 'LIST' },
      ],
    }),

    // soft delete (backend sets isDeleted = true, returns only a message)
    deleteOurTeam: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'ourTeam', id },
        { type: 'ourTeam', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetOurTeamQuery, useCreateOurTeamMutation, useUpdateOurTeamMutation, useDeleteOurTeamMutation } = ourTeamApi
