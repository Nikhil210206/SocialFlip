import { Link, useNavigate } from "react-router-dom";
import MarketplaceCard from "./marketplace/MarketplaceCard";
import { useApiData } from "../lib/useApiData";

export default function LandingPage() {
  const navigate = useNavigate();
  const { data, loading, error } = useApiData("/api/listings");
  const listings = data?.listings.slice(0, 4) || [];

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:py-20">
      <div className="mx-auto max-w-xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
          Social media <span className="text-indigo-600">marketplace</span>
        </h1>
        <p className="mt-4 text-slate-600">
          Browse reviewed listings or submit an eligible account for review.
        </p>
        <form onSubmit={(event) => {
          event.preventDefault();
          const q = new FormData(event.currentTarget).get("q").trim();
          navigate(q ? "/marketplace?" + new URLSearchParams({ q }) : "/marketplace");
        }} className="mt-6 flex gap-2">
          <label htmlFor="home-search" className="sr-only">Search listings</label>
          <input id="home-search" name="q" type="search" maxLength={120} placeholder="Search listings"
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3" />
          <button className="rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white">Search</button>
        </form>
        <div className="mt-5 flex justify-center gap-5 text-sm font-semibold text-indigo-700">
          <Link to="/marketplace">Browse marketplace</Link>
          <Link to="/sell">Submit a listing</Link>
        </div>
      </div>
      <div className="mt-16">
        <h2 className="mb-5 text-2xl font-semibold text-slate-900">Latest listings</h2>
        {loading && <p role="status">Loading listings…</p>}
        {error && <p role="alert">Listings are temporarily unavailable.</p>}
        {!loading && !error && !listings.length && <p className="text-slate-600">No published listings yet.</p>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((listing, index) => <MarketplaceCard key={listing.id} listing={listing} index={index} />)}
        </div>
      </div>
    </section>
  );
}
