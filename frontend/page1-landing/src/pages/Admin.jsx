import { useState } from "react";
import { api } from "../lib/apiClient";
import { useApiData } from "../lib/useApiData";
import { labelFor, STATUS_LABELS } from "../lib/constants";
import { formatPrice } from "../lib/utils";
import ListingFacts from "../components/ListingFacts";
import PlatformIcon from "../components/marketplace/PlatformIcon";
import Pagination from "../components/Pagination";

function ReviewCard({ listing, refresh }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(action) {
    setBusy(true);
    setError("");
    try {
      await api.patch("/api/admin/listings/" + listing.id + "/" + action,
        action === "verify" ? { confirmed: true } : undefined);
      refresh();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="ruled py-7">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-center gap-4">
          <PlatformIcon platform={listing.platform} size={48} />
          <div className="min-w-0">
            <h2 className="break-words text-xl font-medium leading-snug">{listing.title}</h2>
            <p className="break-words text-ink/65">{listing.username} on {labelFor(listing.platform)}</p>
          </div>
        </div>
        <span className={listing.status === "verified" ? "stamp" : "text-ink/65"}>{STATUS_LABELS[listing.status] || listing.status}</span>
      </div>
      {listing.sellerName && <p className="mt-4 break-words">Submitted by {listing.sellerName}, {listing.sellerEmail}</p>}
      <ListingFacts listing={listing} className="mt-4 max-w-[960px] gap-x-12 md:columns-2"
        extra={[["Asking price", formatPrice(listing.price)], ["Monetized", listing.monetized ? "Yes" : "No"]]} />
      <p className="mt-5 max-w-[70ch] whitespace-pre-wrap break-words">{listing.description}</p>
      {error && <p role="alert" className="notice error mt-4">{error}</p>}
      <div className="mt-5 flex flex-wrap gap-3 empty:hidden">
        {listing.status === "pending" && listing.canReview && (
          <button type="button" className={confirming ? "outline-button" : "cut-button h-10"} onClick={() => setConfirming(!confirming)}>
            {confirming ? "Cancel review" : "Review listing"}
          </button>
        )}
        {["pending", "verified"].includes(listing.status) && (
          <button type="button" disabled={busy} className="outline-button text-red-700"
            onClick={() => submit("withdraw")}>Withdraw listing</button>
        )}
      </div>
      {confirming && (
        <form className="notice mt-4 space-y-4" onSubmit={(event) => {
          event.preventDefault();
          submit("verify");
        }}>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-accent" />
            <span>I checked the seller’s ownership and the platform’s transfer rules.</span>
          </label>
          <button type="submit" disabled={busy} className="cut-button h-11">
            {busy ? "Saving…" : "Publish listing"}
          </button>
        </form>
      )}
    </article>
  );
}

export default function AdminPage() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const { data, loading, error } = useApiData("/api/admin/listings?page=" + page, revision);
  const refresh = () => setRevision((current) => current + 1);

  return (
    <div className="shell pb-12 pt-10 sm:pt-14">
      <h1 className="heading pb-8 sm:pb-10">Listings to review</h1>
      {loading && <p role="status">Loading listings…</p>}
      {error && <p role="alert" className="ruled py-6 text-lg">{error.message} <button className="text-link" onClick={refresh}>Try again</button></p>}
      {data && (
        <>
          {data.listings.length === 0 && <p className="ruled py-6 text-lg">No listings on this page.</p>}
          <div>
            {data.listings.map((listing) => <ReviewCard key={listing.id} listing={listing} refresh={refresh} />)}
          </div>
          <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />
        </>
      )}
    </div>
  );
}
