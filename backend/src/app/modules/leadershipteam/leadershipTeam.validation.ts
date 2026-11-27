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

const leaderSchema = z.object({
  // url comes from the uploaded file (or the existing url on update)
  img: z.string().trim().min(1, "Leader image is required"),
  fullName: localized("Full name"),
  designation: localized("Designation"),
  shortDescription: localized("Short description"),
});

export const LeadershipTeamSchema = z.object({
  heading: localized("Heading"),
  backgroundText: localized("Background text"),
  desc: localized("Description"),
  leaders: z.array(leaderSchema).min(1, "At least one leader is required"),
});

// updates: any field can be left out, but a field that is sent must be complete
// (leaders replaces the whole list)
export const LeadershipTeamUpdateSchema = LeadershipTeamSchema.partial();
