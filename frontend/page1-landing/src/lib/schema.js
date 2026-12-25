import { z } from "zod";
import { PLATFORMS, NICHE_CATEGORIES, AUDIENCE_AGE_RANGES } from "./constants";

const count = z.number({ error: "Enter a number." }).int().min(0).max(Number.MAX_SAFE_INTEGER);

export const listingSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(150),
  platform: z.enum(PLATFORMS.map(({ value }) => value), { error: "Select a platform." }),
  username: z.string().trim().min(1, "Enter a handle.").max(100),
  category: z.enum(NICHE_CATEGORIES.map(({ value }) => value), { error: "Select a category." }),
  followersCount: count,
  engagement: z.number({ error: "Enter an engagement rate." }).min(0).max(100),
  monthlyViews: count.optional(),
  country: z.string().trim().min(1, "Enter a country.").max(100),
  audienceAgeRange: z.enum(AUDIENCE_AGE_RANGES.map(({ value }) => value), { error: "Select an age range." }).optional(),
  monetized: z.boolean().default(false),
  price: z.number({ error: "Enter a price." }).min(0.01).max(100000000),
  description: z.string().trim().min(1, "Enter a description.").max(1000),
});
