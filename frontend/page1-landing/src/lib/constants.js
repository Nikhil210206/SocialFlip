export const PLATFORMS = [
  { label: "YouTube", value: "youtube" },
  { label: "TikTok", value: "tiktok" },
  { label: "Twitter / X", value: "twitter" },
  { label: "Facebook", value: "facebook" },
  { label: "LinkedIn", value: "linkedin" },
  { label: "Pinterest", value: "pinterest" },
  { label: "Snapchat", value: "snapchat" },
  { label: "Twitch", value: "twitch" },
];

export const NICHE_CATEGORIES = [
  { label: "Fashion", value: "fashion" },
  { label: "Beauty", value: "beauty" },
  { label: "Fitness", value: "fitness" },
  { label: "Travel", value: "travel" },
  { label: "Food", value: "food" },
  { label: "Tech", value: "tech" },
  { label: "Gaming", value: "gaming" },
  { label: "Finance", value: "finance" },
  { label: "Education", value: "education" },
  { label: "Entertainment", value: "entertainment" },
  { label: "Lifestyle", value: "lifestyle" },
  { label: "Sports", value: "sports" },
  { label: "Music", value: "music" },
  { label: "Art", value: "art" },
  { label: "Business", value: "business" },
  { label: "Health", value: "health" },
  { label: "Parenting", value: "parenting" },
  { label: "Pets", value: "pets" },
  { label: "Photography", value: "photography" },
  { label: "Other", value: "other" },
];

export const AUDIENCE_AGE_RANGES = [
  { label: "13–17", value: "13-17" },
  { label: "18–24", value: "18-24" },
  { label: "25–34", value: "25-34" },
  { label: "35–44", value: "35-44" },
  { label: "45–54", value: "45-54" },
  { label: "55–64", value: "55-64" },
  { label: "65+", value: "65+" },
];

export const STATUS_LABELS = { pending: "Awaiting review", verified: "Reviewed", sold: "Archived listing", withdrawn: "Withdrawn" };

const labels = new Map([...PLATFORMS, ...NICHE_CATEGORIES].map(({ value, label }) => [value, label]));

// Listings store lowercase identifiers. Show people the proper name.
export function labelFor(value) {
  return labels.get(value?.toLowerCase()) ?? value;
}
