import { useState } from "react";
import { Link } from "react-router-dom";
import { useApiData } from "../lib/useApiData";
import PlatformIcon from "../components/marketplace/PlatformIcon";
import Pagination from "../components/Pagination";
import { labelFor } from "../lib/constants";
import { formatPrice } from "../lib/utils";

function answer({ status, offer }) {
  if (offer.status === "accepted") {
    return offer.sellerEmail
      ? <>The seller accepted. Write to <a href={"mailto:" + offer.sellerEmail} className="text-link">{offer.sellerEmail}</a></>
      : "The seller accepted, but their account is gone.";
  }
  if (offer.status === "declined") return "The seller said no.";
  return status === "verified" ? "Waiting for the seller." : "This account is no longer for sale.";
}

export default function OffersPage() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const { data, loading, error } = useApiData("/api/offers?page=" + page, revision);

  return (
    <div className="shell pb-12 pt-10 sm:pt-14">
      <h1 className="heading pb-8 sm:pb-10">My offers</h1>
      {loading && <p role="status">Loading your offers…</p>}
      {error && <p role="alert" className="ruled py-6 text-lg">{error.message} <button className="text-link" onClick={() => setRevision(revision + 1)}>Try again</button></p>}
      {data?.listings.length === 0 && (
        <p className="ruled py-6 text-lg">{page === 1 ? <>You haven’t made an offer yet. <Link to="/marketplace" className="text-link">See what’s for sale</Link></> : "No more offers."}</p>
      )}
      {data?.listings.map((listing) => (
        <article key={listing.id} className="ruled flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-6">
          <div className="flex min-w-0 items-start gap-4">
            <PlatformIcon platform={listing.platform} size={48} />
            <div className="min-w-0">
              <h2 className="break-words text-xl font-medium leading-snug">
                {listing.status === "verified" ? <Link to={"/marketplace/" + listing.id} className="hover:underline">{listing.title}</Link> : listing.title}
              </h2>
              <p className="break-words text-ink/65">{listing.username} on {labelFor(listing.platform)}, asking {formatPrice(listing.price)}</p>
              <p className="mt-2 break-words">{answer(listing)}</p>
            </div>
          </div>
          <p className="flex items-center gap-4"><span className="text-ink/65">You offered</span><span className="tag">{formatPrice(listing.offer.offerAmount)}</span></p>
        </article>
      ))}
      {data && <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />}
    </div>
  );
}
