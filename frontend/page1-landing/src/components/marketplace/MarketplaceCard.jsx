import { Link } from "react-router-dom";
import PlatformIcon from "./PlatformIcon";
import { labelFor } from "../../lib/constants";
import { formatCount, formatPrice } from "../../lib/utils";

export function MarketplaceCardSkeleton() {
  return (
    <div className="tile p-6">
      <div className="flex items-center gap-3">
        <span className="skeleton h-11 w-11 rounded-full" /><span className="skeleton h-6 w-1/2" />
      </div>
      <span className="skeleton mt-5 block h-20" />
      <span className="skeleton mt-6 block h-10 w-28" />
    </div>
  );
}

export default function MarketplaceCard({ listing }) {
  const details = [labelFor(listing.category), listing.country, listing.monetized && "monetized"].filter(Boolean).join(", ");
  return (
    <article className="tile relative flex flex-col items-start p-6">
      <div className="flex max-w-full items-center gap-3">
        <PlatformIcon platform={listing.platform} size={44} />
        <div className="min-w-0">
          <h2 className="line-clamp-2 text-xl font-medium leading-snug">
            {/* The link covers the whole card. */}
            <Link to={"/marketplace/" + listing.id} className="after:absolute after:inset-0 focus-visible:!outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent">
              {listing.title}
            </Link>
          </h2>
          <p className="truncate text-ink/65">{listing.username} on {labelFor(listing.platform)}</p>
        </div>
      </div>
      <p className="mt-4 line-clamp-2">{listing.description}</p>
      <p className="mb-6 mt-4 text-ink/65">
        {formatCount(listing.followersCount)} followers{listing.engagement && ", " + listing.engagement + "% engagement"}
        <br />{details}
      </p>
      <p className="tag mt-auto">{formatPrice(listing.price)}</p>
    </article>
  );
}
