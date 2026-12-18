import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/apiClient";
import { useAuth } from "../context/AuthContext";

function VerifyForm({ listing, onDone }) {
  const [form, setForm] = useState({
    accountEmail: "",
    accountPassword: "",
    recoveryEmail: "",
    notes: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api.patch(`/api/admin/listings/${listing.id}/verify`, form);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (key, label, type = "text") => (
    <div>
      <label className="text-xs font-semibold text-gray-700">{label}</label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 outline-none"
      />
    </div>
  );

  return (
    <form onSubmit={submit} className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-3">
      <p className="text-xs text-gray-500">
        Enter the real account credentials. They are stored securely and delivered to the buyer on purchase.
      </p>
      {error && <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {field("accountEmail", "Account login email")}
        {field("accountPassword", "Account password")}
        {field("recoveryEmail", "Recovery email")}
        {field("notes", "Notes (2FA, handover…)")}
      </div>
      <button
        type="submit"
        disabled={busy}
        className="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
      >
        {busy ? "Verifying…" : "Verify & store credentials"}
      </button>
    </form>
  );
}

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await api.get("/api/admin/listings");
      setListings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login", { state: { from: "/admin" } });
      return;
    }
    if (user.role !== "admin") {
      setError("Admin access required.");
      setLoading(false);
      return;
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  }
  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  }

  const statusBadge = (s) => {
    const map = {
      pending: "bg-amber-100 text-amber-700",
      verified: "bg-green-100 text-green-700",
      sold: "bg-gray-200 text-gray-600",
    };
    return <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${map[s]}`}>{s}</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-3xl font-bold text-gray-900">Admin — Verification</h1>
          <button onClick={load} className="text-sm text-indigo-600 hover:underline">
            Refresh
          </button>
        </div>
        <p className="text-sm text-gray-500 mb-8">
          Review listings, store account credentials and mark them verified so buyers can purchase.
        </p>

        <div className="space-y-3">
          {listings.map((l) => (
            <div key={l.id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-semibold text-gray-800">{l.title}</h2>
                    {statusBadge(l.status)}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {l.username} · {l.platform} · ${Number(l.price).toLocaleString("en-US")}
                    {l.seller?.email ? ` · seller: ${l.seller.email}` : ""}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {l.hasCredentials ? "Credentials stored" : "No credentials yet"}
                  </p>
                </div>
                {l.status !== "sold" && (
                  <button
                    onClick={() => setOpenId(openId === l.id ? null : l.id)}
                    className="shrink-0 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                  >
                    {l.status === "verified" ? "Update credentials" : "Verify"}
                  </button>
                )}
              </div>
              {openId === l.id && (
                <VerifyForm
                  listing={l}
                  onDone={() => {
                    setOpenId(null);
                    load();
                  }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
