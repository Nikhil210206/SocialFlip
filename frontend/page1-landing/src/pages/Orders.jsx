import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaYoutube, FaInstagram, FaTiktok, FaTwitch, FaPinterestP, FaFacebook, FaTwitter } from "react-icons/fa";
import { FiCheckCircle, FiDollarSign, FiChevronDown, FiChevronUp } from "react-icons/fi";
import { api } from "../lib/apiClient";
import { useAuth } from "../context/AuthContext";

function PlatformIcon({ platform }) {
  const p = (platform || "").toLowerCase();
  const map = {
    youtube: <FaYoutube className="text-red-600 text-2xl" />,
    instagram: <FaInstagram className="text-pink-600 text-2xl" />,
    tiktok: <FaTiktok className="text-black text-2xl" />,
    twitch: <FaTwitch className="text-purple-600 text-2xl" />,
    pinterest: <FaPinterestP className="text-red-500 text-2xl" />,
    facebook: <FaFacebook className="text-blue-600 text-2xl" />,
    twitter: <FaTwitter className="text-sky-500 text-2xl" />,
  };
  return (
    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
      {map[p] || <FiDollarSign className="text-gray-500 text-2xl" />}
    </div>
  );
}

function OrderCard({ order }) {
  const [open, setOpen] = useState(false);
  const c = order.credentials || {};
  const date = new Date(order.purchaseDate || order.createdAt).toLocaleDateString(
    "en-US",
    { year: "numeric", month: "short", day: "numeric" }
  );

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex gap-4 flex-1">
          <PlatformIcon platform={order.platform} />
          <div className="flex-1">
            <h2 className="font-semibold text-[17px] text-gray-800 leading-6">{order.title}</h2>
            <p className="text-gray-500 text-sm mt-1">
              {order.username} &bull; {order.platform}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              {order.verified && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border bg-green-50 text-green-700 border-green-200">
                  <FiCheckCircle className="text-sm" /> Verified
                </span>
              )}
              {order.monetized && (
                <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border bg-indigo-50 text-indigo-700 border-indigo-200">
                  <FiDollarSign className="text-sm" /> Monetized
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:flex-col md:items-end gap-3 md:min-w-[210px]">
          <div className="text-right">
            <div className="text-2xl font-bold text-gray-900">
              ${Number(order.price).toLocaleString("en-US")}
            </div>
            <div className="text-xs text-gray-400 uppercase tracking-wide">USD</div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <button
              onClick={() => setOpen(!open)}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              {open ? <FiChevronUp /> : <FiChevronDown />}
              {open ? "Hide Credentials" : "View Credentials"}
            </button>
            <span className="text-xs text-gray-400">Purchased: {date}</span>
          </div>
        </div>
      </div>

      {open && (
        <div className="mt-4 bg-gray-50 border border-gray-200 rounded-xl p-4">
          <p className="text-xs text-gray-500 mb-3">
            Account credentials (also emailed to you). Change the password after logging in.
          </p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Login email</dt>
              <dd className="font-mono text-gray-800">{c.accountEmail || "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Password</dt>
              <dd className="font-mono text-gray-800">{c.accountPassword || "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Recovery email</dt>
              <dd className="font-mono text-gray-800">{c.recoveryEmail || "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-gray-500">Notes</dt>
              <dd className="text-gray-800">{c.notes || "—"}</dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login", { state: { from: "/orders" } });
      return;
    }
    (async () => {
      try {
        setOrders(await api.get("/api/orders/mine"));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading, navigate]);

  return (
    <div className="min-h-screen bg-[#f8f8fb]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">My Orders</h1>
        <p className="text-sm text-gray-500 mb-8">
          Accounts you've purchased. Credentials are emailed after checkout.
        </p>

        {loading && <p className="text-gray-500">Loading…</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && !error && orders.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">
            <p className="text-gray-600 mb-4">You haven't purchased anything yet.</p>
            <Link
              to="/marketplace"
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg transition"
            >
              Browse the marketplace
            </Link>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {orders.map((o) => (
            <OrderCard key={o._id} order={o} />
          ))}
        </div>
      </div>
    </div>
  );
}
