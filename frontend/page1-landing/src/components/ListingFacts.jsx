import { labelFor } from "../lib/constants";

export default function ListingFacts({ listing, extra = [], className = "" }) {
  const facts = [
    ...extra,
    ["Followers", listing.followers],
    ["Engagement", listing.engagement && listing.engagement + "%"],
    ["Category", labelFor(listing.category)],
    ["Audience country", listing.country],
    ["Monthly views", listing.monthlyViews?.toLocaleString("en-US")],
    ["Audience age range", listing.audienceAgeRange],
  ].filter(([, value]) => value != null && value !== "");

  return (
    <dl className={className}>
      {facts.map(([label, value]) => (
        <div key={label} className="fact"><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}
