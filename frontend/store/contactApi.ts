import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const CITIES = [
  "Abu Dhabi",
  "Al Shamkhah",
  "Yas Island",
  "Saadiyat Island",
  "Fujairah",
  "Khalifa City",
] as const;

export type City = (typeof CITIES)[number];

export interface IContact {
  _id: string;
  fullName: string;
  emailAddress: string;
  phone: string;
  city?: City;
  message: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

// what the website form sends ("" city = nothing selected)
export type ContactPayload = Pick<
  IContact,
  "fullName" | "emailAddress" | "phone" | "message"
> & {
  city?: City | "";
};

interface ApiMessage {
  success: boolean;
  statusCode?: number;
  message: string;
}

interface ContactResponse extends ApiMessage {
  data: IContact | IContact[];
}

export const contactApi = createApi({
  reducerPath: "contactApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Contact"],

  endpoints: (builder) => ({
    getContact: builder.query<IContact[], void>({
      query: () => "/enquiries-contacts",

      transformResponse: (response: ContactResponse): IContact[] =>
        Array.isArray(response.data)
          ? response.data
          : response.data
            ? [response.data]
            : [],

      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "Contact" as const,
          id: _id,
        })),
        { type: "Contact" as const, id: "LIST" },
      ],
    }),

    getContactById: builder.query<IContact, string>({
      query: (id) => `/enquiries-contacts/${id}`,

      transformResponse: (response: ContactResponse) =>
        response.data as IContact,

      providesTags: (_result, _error, id) => [{ type: "Contact", id }],
    }),

    // backend replies with { success, message } only (no document)
    createContact: builder.mutation<ApiMessage, ContactPayload>({
      query: (body) => ({
        url: "/enquiries-contacts",
        method: "POST",
        body,
      }),

      invalidatesTags: [{ type: "Contact", id: "LIST" }],
    }),

    deleteContact: builder.mutation<ApiMessage, string>({
      query: (id) => ({
        url: `/enquiries-contacts/${id}`,
        method: "DELETE",
      }),

      invalidatesTags: (_result, _error, id) => [
        { type: "Contact", id },
        { type: "Contact", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetContactQuery,
  useGetContactByIdQuery,
  useCreateContactMutation,
  useDeleteContactMutation,
} = contactApi;
