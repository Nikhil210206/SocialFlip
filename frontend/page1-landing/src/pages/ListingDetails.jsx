import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PlatformIcon from "../components/marketplace/PlatformIcon";
import { api } from "../lib/apiClient";
import { useApiData } from "../lib/useApiData";
import { useAuth } from "../context/AuthContext";

function OfferForm({ listingId }) {
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  if (loading) return null;

  async function submit(event) {
    event.preventDefault();
    const { valueAsNumber } = event.currentTarget.elements.offer;
    setBusy(true);
    setResult(null);
    try {
      const { message } = await api.post("/api/listings/" + listingId + "/offers", { offerAmount: valueAsNumber });
      setResult({ message, sent: true });
    } catch (error) {
      setResult({ message: error.message, sent: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-6 border-t pt-5">
      <h2 className="font-semibold">Send an offer</h2>
      <p className="mt-1 text-sm text-slate-600">Offers express interest. No payment or reservation is made.</p>
      {!user ? (
        <Link to="/login" state={{ from: "/marketplace/" + listingId }} className="mt-3 inline-block text-indigo-700">
          Sign in to send an offer
        </Link>
      ) : !result?.sent && (
        <form onSubmit={submit} className="mt-3 flex flex-wrap items-end gap-2">
          <label className="text-sm">
            Offer amount (USD)
            <input name="offer" type="number" required min="0.01" max="100000000" step="0.01"
              className="mt-1 block w-40 rounded-lg border px-3 py-2" />
          </label>
          <button disabled={busy} className="rounded-lg bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            {busy ? "Sending…" : "Send offer"}
          </button>
        </form>
      )}
      {result && <p role={result.sent ? "status" : "alert"} className="mt-3 text-sm">{result.message}</p>}
    </section>
  );
}

export default function ListingDetails() {
  const { id } = useParams();
  const { data: listing, error, loading } = useApiData("/api/listings/" + encodeURIComponent(id));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/marketplace" className="text-sm font-medium text-indigo-700">Back to marketplace</Link>
      {loading && <p className="mt-6" role="status">Loading listing…</p>}
      {error && <p className="mt-6" role="alert">{error.message}</p>}
      {listing && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <PlatformIcon platform={listing.platform} size={44} />
              <div>
                <h1 className="text-2xl font-semibold">{listing.title}</h1>
                <p className="text-sm text-slate-600">{listing.username} · {listing.platform}</p>
              </div>
            </div>
            <dl className="my-6 grid grid-cols-2 gap-4 text-sm">
              {[
                ["Followers", listing.followers],
                ["Engagement", listing.engagement && listing.engagement + "%"],
                ["Category", listing.category],
                ["Audience country", listing.country],
                ["Monthly views", listing.monthlyViews?.toLocaleString("en-US")],
                ["Audience age range", listing.audienceAgeRange],
              ].filter(([, value]) => value != null && value !== "").map(([label, value]) => (
                <div key={label}>
                  <dt className="text-slate-600">{label}</dt><dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <h2 className="font-semibold">Description</h2>
            <p className="mt-2 whitespace-pre-wrap break-words text-slate-700">{listing.description}</p>
          </article>
          <aside className="self-start rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm text-slate-600">Asking price</p>
            <p className="text-3xl font-semibold">{listing.price.toLocaleString("en-US", { style: "currency", currency: "USD" })}</p>
            <p className="mt-3 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">Checkout is currently unavailable.</p>
            <OfferForm key={listing.id} listingId={listing.id} />
          </aside>
        </div>
      )}
    </div>
  );
}
