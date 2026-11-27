import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}

export interface ICEOIntro {
  _id: string
  title: ILocalizedText
  subTitle: ILocalizedText
  highlightText: ILocalizedText
  shortDesc: ILocalizedText
  desc: ILocalizedText
  quote: ILocalizedText
  ceoName: ILocalizedText
  designation: ILocalizedText
  presentLabel: ILocalizedText
  locations: ILocalizedText[]
  ceoImg: string
  bgImg: string
  video?: string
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

// must match the path where ceoIntroRouter is mounted on the backend
const URL = '/ceo-intro'

export const ceoIntroApi = createApi({
  // must match the key used in your store's reducer map
  reducerPath: 'ceoIntroApi',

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

  tagTypes: ['CEOIntro'],

  endpoints: (builder) => ({
    // list (don't pass lang in the admin panel, you need both en and ar)
    // the page uses the first document: list[0]
    getCEOIntro: builder.query<ICEOIntro[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<ICEOIntro[]>) => response.data ?? [],
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'CEOIntro' as const, id: _id })), { type: 'CEOIntro' as const, id: 'LIST' }]
          : [{ type: 'CEOIntro' as const, id: 'LIST' }],
    }),

    // create (FormData: title[en], title[ar], subTitle[en], ... locations[0][en], locations[0][ar], ...
    // plus files ceoImg and bgImg (both required) and video (optional))
    createCEOIntro: builder.mutation<ICEOIntro, FormData>({
      query: (formData) => ({
        url: URL,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<ICEOIntro>) => response.data,
      invalidatesTags: [{ type: 'CEOIntro', id: 'LIST' }],
    }),

    // update (FormData: any of the same fields; a field that is sent needs both en and ar,
    // locations replaces the whole list, ceoImg / bgImg / video only if a new file is chosen)
    updateCEOIntro: builder.mutation<ICEOIntro, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `${URL}/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<ICEOIntro>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'CEOIntro', id },
        { type: 'CEOIntro', id: 'LIST' },
      ],
    }),

    // soft delete (backend sets isDeleted = true, returns only a message)
    deleteCEOIntro: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `${URL}/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: ApiResponse<undefined>) => ({
        message: response.message,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'CEOIntro', id },
        { type: 'CEOIntro', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetCEOIntroQuery, useCreateCEOIntroMutation, useUpdateCEOIntroMutation, useDeleteCEOIntroMutation } = ceoIntroApi
