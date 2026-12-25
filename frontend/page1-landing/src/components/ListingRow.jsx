import { Link } from "react-router-dom";
import PlatformIcon from "./marketplace/PlatformIcon";
import { labelFor } from "../lib/constants";
import { formatCount, formatPrice } from "../lib/utils";

const columns = "grid grid-cols-[40px_1fr_auto] items-center gap-x-4 sm:grid-cols-[48px_1fr_auto] lg:grid-cols-[48px_1fr_190px_190px] lg:gap-x-6";

export function ListingRowSkeleton() {
  return (
    <li className={columns + " ruled py-5"}>
      <span className="skeleton h-10 w-10 rounded-full sm:h-12 sm:w-12" />
      <span className="skeleton h-6 w-2/3" />
      <span className="skeleton h-9 w-24 lg:col-start-4 lg:justify-self-end" />
    </li>
  );
}

export default function ListingRow({ listing }) {
  return (
    <li className="ruled">
      <Link to={"/marketplace/" + listing.id} className={columns + " group py-5"}>
        <span className="[&>svg]:h-10 [&>svg]:w-10 sm:[&>svg]:h-12 sm:[&>svg]:w-12">
          <PlatformIcon platform={listing.platform} size={48} />
        </span>
        <span className="min-w-0">
          <span className="line-clamp-2 text-lg font-medium leading-snug decoration-2 underline-offset-4 group-hover:underline sm:line-clamp-1 sm:text-2xl">{listing.title}</span>
          <span className="block truncate text-ink/65">
            <span className="lg:hidden">{formatCount(listing.followersCount)} followers<span className="sr-only sm:not-sr-only"> on {labelFor(listing.platform)}</span></span>
            <span className="hidden lg:inline">{listing.username} on {labelFor(listing.platform)}</span>
          </span>
        </span>
        <span className="hidden lg:block">
          {formatCount(listing.followersCount)} followers
          {listing.engagement && <><br />{listing.engagement}% engagement</>}
        </span>
        <span className="tag justify-self-end">{formatPrice(listing.price)}</span>
      </Link>
    </li>
  );
}
