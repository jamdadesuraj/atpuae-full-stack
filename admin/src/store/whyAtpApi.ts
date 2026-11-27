import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface IPoints {
  icon: string
  title: ILocalizedText
  desc: ILocalizedText
}

export interface IWhyAtp {
  _id: string
  mainImg: string
  badgeText: ILocalizedText
  heading: ILocalizedText
  desc: ILocalizedText
  points: IPoints[]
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

// must match the path where whyAtpRouter is mounted on the backend
const URL = '/why-atp'

export const whyAtpApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: 'whyAtpApi',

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

  tagTypes: ['whyAtp'],

  endpoints: (builder) => ({
    // list (don't pass lang in the admin panel, you need both en and ar)
    // the page uses the first document: list[0]
    getWhyAtp: builder.query<IWhyAtp[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<IWhyAtp[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: 'whyAtp' as const,
                id: _id,
              })),
              { type: 'whyAtp' as const, id: 'LIST' },
            ]
          : [{ type: 'whyAtp' as const, id: 'LIST' }],
    }),

    // create (FormData: badgeText[en], badgeText[ar], heading[en], heading[ar], desc[en], desc[ar],
    // points[0][title][en], points[0][title][ar], points[0][desc][en], points[0][desc][ar], ...
    // plus files: mainImg and one icon per point as points[0][icon], points[1][icon], ...
    // all required)
    createWhyAtp: builder.mutation<IWhyAtp, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<IWhyAtp>) => response.data,
      invalidatesTags: [{ type: 'whyAtp', id: 'LIST' }],
    }),

    // update (FormData: any of the same fields; a field that is sent needs both en and ar,
    // points replaces the whole list: for each point send either a new file in
    // points[i][icon] or the existing url as a text field with the same name,
    // mainImg only if a new file is chosen)
    updateWhyAtp: builder.mutation<IWhyAtp, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IWhyAtp>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'whyAtp', id },
        { type: 'whyAtp', id: 'LIST' },
      ],
    }),

    // soft delete (backend sets isDeleted = true, returns only a message)
    deleteWhyAtp: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'whyAtp', id },
        { type: 'whyAtp', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetWhyAtpQuery, useCreateWhyAtpMutation, useUpdateWhyAtpMutation, useDeleteWhyAtpMutation } = whyAtpApi
