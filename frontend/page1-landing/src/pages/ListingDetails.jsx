import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import PlatformIcon from "../components/marketplace/PlatformIcon";
import ListingFacts from "../components/ListingFacts";
import { api } from "../lib/apiClient";
import { useApiData } from "../lib/useApiData";
import { useAuth } from "../context/AuthContext";
import { labelFor } from "../lib/constants";
import { formatPrice } from "../lib/utils";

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
    <section className="ruled mt-6 pt-6">
      <h2 className="subheading">Make an offer</h2>
      <p className="mt-2">It tells the seller you’re interested. Nothing is paid and the account isn’t held for you. If the seller accepts, you’ll see each other’s email address.</p>
      {!user ? (
        <Link to="/login" state={{ from: "/marketplace/" + listingId }} className="cut-button mt-5 h-12 w-full">
          Log in to make an offer
        </Link>
      ) : !result?.sent && (
        <form onSubmit={submit} className="mt-5">
          <label className="block font-medium">
            Your offer (USD)
            <input name="offer" type="number" required min="0.01" max="100000000" step="0.01"
              className="field mt-1.5 font-normal" />
          </label>
          <button disabled={busy} className="cut-button mt-3 h-12 w-full">
            {busy ? "Sending…" : "Send offer"}
          </button>
        </form>
      )}
      {result && <p role={result.sent ? "status" : "alert"} className={"notice mt-4" + (result.sent ? "" : " error")}>{result.message}</p>}
    </section>
  );
}

export default function ListingDetails() {
  const { id } = useParams();
  const { data: listing, error, loading } = useApiData("/api/listings/" + encodeURIComponent(id));

  return (
    <div className="shell pb-12 pt-8 sm:pt-10">
      <Link to="/marketplace" className="text-link">Back to marketplace</Link>
      {loading && <p className="mt-8 text-lg" role="status">Loading listing…</p>}
      {error && <p className="mt-8 ruled py-6 text-lg" role="alert">{error.message}</p>}
      {listing && (
        <div className="mt-8 grid grid-cols-1 gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <article>
            <div className="flex items-center gap-3">
              <PlatformIcon platform={listing.platform} size={44} />
              <p className="min-w-0 break-words text-lg text-ink/65">{listing.username} on {labelFor(listing.platform)}</p>
            </div>
            <h1 className="heading mt-5 text-balance break-words">{listing.title}</h1>
            <ListingFacts listing={listing} className="mt-8 max-w-[560px]"
              extra={[["Monetized", listing.monetized ? "Yes" : "No"]]} />
            <h2 className="subheading mt-10">What the seller says</h2>
            <p className="mt-3 max-w-[65ch] whitespace-pre-wrap break-words text-lg leading-relaxed">{listing.description}</p>
          </article>
          <aside className="tile self-start p-6 lg:sticky lg:top-[96px]">
            <p className="mb-2">Asking price</p>
            <p className="tag !text-[44px]">{formatPrice(listing.price)}</p>
            <p className="mt-5">You can’t pay on flipearn yet, only make an offer.</p>
            <OfferForm key={listing.id} listingId={listing.id} />
          </aside>
        </div>
      )}
    </div>
  );
}
