import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface IProcessSteps {
  title: ILocalizedText
  shortDesc: ILocalizedText
  img: string
}

export interface IOurProcess {
  _id: string
  title: ILocalizedText
  subTitle: ILocalizedText
  highlightText: ILocalizedText
  shortDesc: ILocalizedText
  desc: ILocalizedText
  buttonText: ILocalizedText
  buttonLink: ILocalizedText
  processSteps: IProcessSteps[]
  bgImg: string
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

const URL = '/our-process'

export const ourProcessApi = createApi({
  reducerPath: 'ourProcessApi',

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

  tagTypes: ['ourProcess'],

  endpoints: (builder) => ({
    getOurProcess: builder.query<IOurProcess[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<IOurProcess[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: 'ourProcess' as const,
                id: _id,
              })),
              { type: 'ourProcess' as const, id: 'LIST' },
            ]
          : [{ type: 'ourProcess' as const, id: 'LIST' }],
    }),

    createOurProcess: builder.mutation<IOurProcess, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<IOurProcess>) => response.data,
      invalidatesTags: [{ type: 'ourProcess', id: 'LIST' }],
    }),

    updateOurProcess: builder.mutation<IOurProcess, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<IOurProcess>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'ourProcess', id },
        { type: 'ourProcess', id: 'LIST' },
      ],
    }),

    // soft delete (backend sets isDeleted = true, returns only a message)
    deleteOurProcess: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'ourProcess', id },
        { type: 'ourProcess', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetOurProcessQuery, useCreateOurProcessMutation, useUpdateOurProcessMutation, useDeleteOurProcessMutation } = ourProcessApi
