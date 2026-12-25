import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApiData } from "../lib/useApiData";
import { api } from "../lib/apiClient";
import PlatformIcon from "../components/marketplace/PlatformIcon";
import { labelFor, STATUS_LABELS } from "../lib/constants";
import { formatPrice } from "../lib/utils";
import Pagination from "../components/Pagination";

function OwnedListing({ listing, onChange, open, onToggle }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const canAnswer = listing.status === "verified" && listing.offers.some(({ status }) => status === "pending");

  async function send(action, body) {
    setBusy(true);
    setError("");
    try {
      await api.patch("/api/listings/" + listing.id + action, body);
      onChange();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="ruled py-6">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          <PlatformIcon platform={listing.platform} size={48} />
          <div className="min-w-0">
            <h2 className="break-words text-xl font-medium leading-snug">{listing.title}</h2>
            <p className="break-words text-ink/65">{listing.username} on {labelFor(listing.platform)}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <span className={listing.status === "verified" ? "stamp" : "text-ink/65"}>{STATUS_LABELS[listing.status] || listing.status}</span>
          <span className="tag">{formatPrice(listing.price)}</span>
          {["pending", "verified"].includes(listing.status) && (
            <button type="button" onClick={() => send("/withdraw")} disabled={busy} className="outline-button">Withdraw</button>
          )}
        </div>
      </div>
      {error && <p role="alert" className="notice error mt-4">{error}</p>}
      {listing.offers.length > 0 && (
        <details open={open} onToggle={(event) => onToggle(event.currentTarget.open)} className="mt-4 max-w-[560px] sm:ml-16">
          <summary className="cursor-pointer font-medium">{listing.offers.length} {listing.offers.length === 1 ? "offer" : "offers"}</summary>
          {canAnswer && <p className="mt-3">Accept an offer and you and the buyer see each other’s email address, so you can sort out the rest.</p>}
          <ul className="mt-3">
            {listing.offers.map((offer) => (
              <li key={offer.buyerId} className="py-1.5">
                <div className="fact !py-0">
                  <span className="min-w-0 break-words">{offer.buyerName}</span><span className="order-2 font-medium tabular-nums">{formatPrice(offer.offerAmount)}</span>
                </div>
                {offer.status === "declined" && <p className="text-ink/65">Declined</p>}
                {offer.status === "accepted" && (
                  <p className="break-words">Accepted. {offer.buyerEmail
                    ? <>Write to <a href={"mailto:" + offer.buyerEmail} className="text-link">{offer.buyerEmail}</a></>
                    : "This buyer’s account is gone."}</p>
                )}
                {offer.status === "pending" && listing.status === "verified" && (
                  <div className="mb-2 mt-2 flex gap-3">
                    <button type="button" disabled={busy} className="cut-button h-10" aria-label={"Accept the offer from " + offer.buyerName}
                      onClick={() => send("/offers/" + offer.buyerId, { status: "accepted" })}>Accept</button>
                    <button type="button" disabled={busy} className="outline-button" aria-label={"Decline the offer from " + offer.buyerName}
                      onClick={() => send("/offers/" + offer.buyerId, { status: "declined" })}>Decline</button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  // Kept here so an answered offer stays open while the list reloads.
  const [openOffers, setOpenOffers] = useState({});
  const refresh = () => setRevision((current) => current + 1);
  const { data, loading, error } = useApiData("/api/listings?mine=1&page=" + page, revision);

  return (
    <div className="shell pb-12 pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5 pb-8 sm:pb-10">
        <div><h1 className="heading">My listings</h1><p className="mt-4 text-lg text-ink/65">{user.name}</p></div>
        <Link to="/sell" className="cut-button h-12">List an account</Link>
      </div>
      {loading && <p role="status">Loading your listings…</p>}
      {error && <p role="alert" className="ruled py-6 text-lg">{error.message} <button className="text-link" onClick={refresh}>Try again</button></p>}
      {data && (
        <>
          {data.listings.length === 0 && <p className="ruled py-6 text-lg">{page === 1 ? "You haven’t listed anything yet." : "No more listings."}</p>}
          <div>
            {data.listings.map((listing) => (
              <OwnedListing key={listing.id} listing={listing} onChange={refresh} open={Boolean(openOffers[listing.id])}
                onToggle={(open) => setOpenOffers((current) => ({ ...current, [listing.id]: open }))} />
            ))}
          </div>
          <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />
        </>
      )}
    </div>
  );
}
