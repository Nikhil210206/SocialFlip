import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApiData } from "../lib/useApiData";
import { api } from "../lib/apiClient";
import Pagination from "../components/Pagination";

const statusLabels = { pending: "Awaiting review", verified: "Reviewed", sold: "Archived listing", withdrawn: "Withdrawn" };
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function OwnedListing({ listing, onChange }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function withdraw() {
    setBusy(true);
    setError("");
    try {
      await api.patch("/api/listings/" + listing.id + "/withdraw");
      onChange();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-xl border bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{listing.title}</h2>
          <p className="text-sm text-slate-600">{listing.username} · {listing.platform} · {money.format(listing.price)}</p>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full bg-slate-100 px-3 py-1">{statusLabels[listing.status] || listing.status}</span>
          {["pending", "verified"].includes(listing.status) && (
            <button type="button" onClick={withdraw} disabled={busy} className="text-indigo-700 underline disabled:opacity-50">
              {busy ? "Withdrawing…" : "Withdraw"}
            </button>
          )}
        </div>
      </div>
      {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
      {listing.offers.length > 0 && (
        <details className="mt-4 border-t pt-3 text-sm">
          <summary className="cursor-pointer">{listing.offers.length} {listing.offers.length === 1 ? "offer" : "offers"}</summary>
          <ul className="mt-2 space-y-1">
            {listing.offers.map(({ buyerName, offerAmount, createdAt }, index) => (
              <li key={createdAt + "-" + index}>{buyerName} · {money.format(offerAmount)}</li>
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
  const refresh = () => setRevision((current) => current + 1);
  const { data, loading, error } = useApiData("/api/listings?mine=1&page=" + page, revision);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-semibold">My listings</h1><p className="text-sm text-slate-600">{user.name}</p></div>
        <Link to="/sell" className="rounded-lg bg-indigo-600 px-4 py-2 text-white">New listing</Link>
      </div>
      {loading && <p role="status">Loading your listings…</p>}
      {error && <p role="alert">{error.message} <button className="underline" onClick={refresh}>Try again</button></p>}
      {data && (
        <>
          {data.listings.length === 0 && <p className="text-slate-600">You have no listings on this page.</p>}
          <div className="space-y-3">
            {data.listings.map((listing) => <OwnedListing key={listing.id} listing={listing} onChange={refresh} />)}
          </div>
          <Pagination page={page} hasMore={data.hasMore} onChange={setPage} />
        </>
      )}
    </div>
  );
}
