export default function ListingFacts({ listing, extra = [], className = "" }) {
  const facts = [
    ...extra,
    ["Followers", listing.followers],
    ["Engagement", listing.engagement && listing.engagement + "%"],
    ["Category", listing.category],
    ["Audience country", listing.country],
    ["Monthly views", listing.monthlyViews?.toLocaleString("en-US")],
    ["Audience age range", listing.audienceAgeRange],
  ].filter(([, value]) => value != null && value !== "");

  return (
    <dl className={"grid grid-cols-2 gap-4 text-sm " + className}>
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt className="text-slate-600">{label}</dt><dd className="font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
