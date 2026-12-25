import { Fragment } from "react";
import { Link } from "react-router-dom";
import ListingRow, { ListingRowSkeleton } from "./ListingRow";
import MarketHero from "./MarketHero";
import SellingSteps from "./SellingSteps";
import { PLATFORMS } from "../lib/constants";
import { useApiData } from "../lib/useApiData";

export default function LandingPage() {
  const { data, loading, error } = useApiData("/api/listings");
  const config = useApiData("/api/config");
  const listings = data?.listings.slice(0, 5) || [];
  const platforms = PLATFORMS.filter(({ value }) => config.data?.listingPlatforms.includes(value));

  return (
    <>
      <MarketHero />
      <div className="shell pt-14 sm:pt-20">
        <section aria-labelledby="latest">
          <h2 id="latest" className="heading pb-6">Just in</h2>
          {error && <p role="alert" className="ruled py-6 text-lg">We can’t load the listings right now.</p>}
          {loading && <p role="status" className="sr-only">Loading listings…</p>}
          {!loading && !error && !listings.length && (
            <p className="ruled py-6 text-lg">
              Nothing for sale yet. <Link to="/sell" className="text-link">List the first one</Link>
            </p>
          )}
          <ul>
            {loading && [0, 1, 2, 3, 4].map((key) => <ListingRowSkeleton key={key} />)}
            {listings.map((listing) => <ListingRow key={listing.id} listing={listing} />)}
          </ul>
          {listings.length > 0 && (
            <p className="ruled max-w-none pt-6 text-lg leading-relaxed">
              <Link to="/marketplace" className="text-link">See everything for sale</Link>
              {platforms.length > 1 && (
                <>, or only{" "}
                  {platforms.map(({ value, label }, index) => (
                    <Fragment key={value}>
                      {index > 0 && (index === platforms.length - 1 ? " or " : ", ")}
                      <Link to={"/marketplace?platform=" + value} className="text-link">{label}</Link>
                    </Fragment>
                  ))}.
                </>
              )}
            </p>
          )}
        </section>
        <SellingSteps />
      </div>
    </>
  );
}
