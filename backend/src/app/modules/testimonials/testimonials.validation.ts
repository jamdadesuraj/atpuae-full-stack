import { z } from "zod";

const localized = (label: string, min = 2) =>
  z.object({
    en: z
      .string()
      .trim()
      .min(min, `${label} (English) must be at least ${min} characters`),
    ar: z
      .string()
      .trim()
      .min(min, `${label} (Arabic) must be at least ${min} characters`),
  });

// image comes from req.file, so it is not validated here
export const TestimonialsSchema = z.object({
  clientName: localized("Client name"),
  designation: localized("Designation"),
  message: localized("Message"),
  // multipart sends numbers as strings, so coerce first
  rating: z.coerce
    .number()
    .int("Rating must be a whole number")
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  status: z.enum(["active", "inactive"]).default("active"),
});

// updates: any field can be left out, but a localized field that is sent needs both languages
export const TestimonialsUpdateSchema = TestimonialsSchema.partial();
