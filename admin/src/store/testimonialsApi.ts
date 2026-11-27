import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface ITestimonials {
  _id: string
  clientName: ILocalizedText
  designation: ILocalizedText
  message: ILocalizedText
  rating: number
  status: 'active' | 'inactive'
  image: string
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


const URL = '/testimonials'

export const testimonialsApi = createApi({

  reducerPath: 'testimonialsApi',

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

  tagTypes: ['testimonials'],

  endpoints: (builder) => ({

    getTestimonials: builder.query<ITestimonials[], 'active' | 'inactive' | void>({
      query: (status) => ({
        url: URL,
        method: 'GET',
        params: status ? { status } : undefined,
      }),
      transformResponse: (response: ApiResponse<ITestimonials[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: 'testimonials' as const,
                id: _id,
              })),
              { type: 'testimonials' as const, id: 'LIST' },
            ]
          : [{ type: 'testimonials' as const, id: 'LIST' }],
    }),


    createTestimonial: builder.mutation<ITestimonials, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<ITestimonials>) => response.data,
      invalidatesTags: [{ type: 'testimonials', id: 'LIST' }],
    }),


    updateTestimonial: builder.mutation<ITestimonials, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<ITestimonials>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'testimonials', id },
        { type: 'testimonials', id: 'LIST' },
      ],
    }),


    deleteTestimonial: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'testimonials', id },
        { type: 'testimonials', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetTestimonialsQuery, useCreateTestimonialMutation, useUpdateTestimonialMutation, useDeleteTestimonialMutation } = testimonialsApi
