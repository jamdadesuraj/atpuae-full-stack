import { z } from "zod";
import { CITIES } from "./contacts.interface";

export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100),
  emailAddress: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(150),
  // digits, spaces, +, -, parentheses (works for UAE numbers like +971 50 123 4567)
  phone: z
    .string()
    .trim()
    .regex(/^[+()\d\s-]{6,25}$/, "Enter a valid phone number"),
  // "" (nothing selected) is treated as not provided
  city: z.preprocess(
    (v) => (v === "" ? undefined : v),
    z.enum(CITIES, { message: "Select a valid city" }).optional(),
  ),

  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters")
    .max(2000),
});
