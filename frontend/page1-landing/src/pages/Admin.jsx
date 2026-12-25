import { useState } from "react";
import { api } from "../lib/apiClient";
import { useApiData } from "../lib/useApiData";
import { formatPrice } from "../lib/utils";
import ListingFacts from "../components/ListingFacts";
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
    <article className="rounded-xl border bg-white p-5">
      <h2 className="font-semibold">{listing.title}</h2>
      <p className="text-sm text-slate-600">{listing.username} · {listing.platform} · {listing.status}</p>
      {listing.sellerName && <p className="mt-1 text-sm text-slate-700">Submitted by {listing.sellerName} · {listing.sellerEmail}</p>}
      <ListingFacts listing={listing} className="mt-3 sm:grid-cols-4"
        extra={[["Asking price", formatPrice(listing.price)], ["Monetized", listing.monetized ? "Yes" : "No"]]} />
      <p className="mt-3 whitespace-pre-wrap break-words text-sm">{listing.description}</p>
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        {listing.status === "pending" && listing.canReview && (
          <button type="button" className="text-indigo-700 underline" onClick={() => setConfirming(!confirming)}>
            {confirming ? "Cancel review" : "Review listing"}
          </button>
        )}
        {["pending", "verified"].includes(listing.status) && (
          <button type="button" disabled={busy} className="text-red-700 underline disabled:opacity-50"
            onClick={() => submit("withdraw")}>Withdraw listing</button>
        )}
      </div>
      {confirming && (
        <form className="mt-3 space-y-3 rounded-lg bg-slate-50 p-3" onSubmit={(event) => {
          event.preventDefault();
          submit("verify");
        }}>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" required className="mt-1" />
            <span>I checked the seller’s ownership and the platform’s transfer rules.</span>
          </label>
          <button type="submit" disabled={busy} className="rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white disabled:opacity-50">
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
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-5 text-3xl font-semibold">Listing review</h1>
      {loading && <p role="status">Loading listings…</p>}
      {error && <p role="alert">{error.message} <button className="underline" onClick={refresh}>Try again</button></p>}
      {data && (
        <>
          {data.listings.length === 0 && <p>No listings on this page.</p>}
          <div className="space-y-3">
            {data.listings.map((listing) => <ReviewCard key={listing.id} listing={listing} refresh={refresh} />)}
          </div>
          <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />
        </>
      )}
    </div>
  );
}
