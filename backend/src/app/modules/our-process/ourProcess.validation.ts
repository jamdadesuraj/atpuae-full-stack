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

const processStepSchema = z.object({
  title: localized("Step title"),
  shortDesc: localized("Step short description"),
  // url comes from the uploaded file (or the existing url on update)
  img: z.string().trim().min(1, "Step image is required"),
});

// bgImg comes from req.files, so it is not validated here
export const OurProcessSchema = z.object({
  title: localized("Title"),
  subTitle: localized("Sub title"),
  highlightText: localized("Highlight text"),
  shortDesc: localized("Short description"),
  desc: localized("Description"),
  buttonText: localized("Button text"),
  buttonLink: localized("Button link", 1),

  processSteps: z
    .array(processStepSchema)
    .min(1, "At least one process step is required"),
});

// updates: any field can be left out, but a field that is sent must be complete
// (processSteps replaces the whole list)
export const OurProcessUpdateSchema = OurProcessSchema.partial();
