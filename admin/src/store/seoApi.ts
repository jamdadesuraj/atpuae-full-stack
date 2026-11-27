import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ILocalizedText {
  en: string
  ar: string
}


export const SEO_PAGES = [
  { slug: 'why-atp', label: 'Why ATP' },
  { slug: 'faq', label: 'FAQ' },
  { slug: 'our-team', label: 'Our Team' },
  { slug: 'location', label: 'Location' },
  { slug: 'projects', label: 'Projects' },
  { slug: 'developers', label: 'Developers' },
  { slug: 'services', label: 'Services' },
  { slug: 'about-us', label: 'About Us' },
  { slug: 'contact-us', label: 'Contact Us' },
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms-conditions', label: 'Terms & Conditions' },
] as const

export type SeoPage = (typeof SEO_PAGES)[number]['slug']

export interface ISeo {
  _id: string
  page: SeoPage
  title: ILocalizedText
  subTitle: ILocalizedText
  media: string
  mediaType: 'image' | 'video'
  createdAt: string
  updatedAt: string
}

interface ApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}


const URL = '/seo'

export const seoApi = createApi({
  reducerPath: 'seoApi',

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

  tagTypes: ['seo'],

  endpoints: (builder) => ({
    // all pages (don't pass lang in the admin panel, you need both en and ar)
    getSeo: builder.query<ISeo[], void>({
      query: () => ({ url: URL, method: 'GET' }),
      transformResponse: (response: ApiResponse<ISeo[]>) => response.data ?? [],
      providesTags: [{ type: 'seo', id: 'LIST' }],
    }),


    saveSeo: builder.mutation<ISeo, { page: SeoPage; data: FormData }>({
      query: ({ page, data }) => ({
        url: `${URL}/${page}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<ISeo>) => response.data,
      invalidatesTags: [{ type: 'seo', id: 'LIST' }],
    }),
  }),
})

export const { useGetSeoQuery, useSaveSeoMutation } = seoApi