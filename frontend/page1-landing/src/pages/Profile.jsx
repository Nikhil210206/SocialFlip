import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/apiClient";
import { useAuth } from "../context/AuthContext";
import {
  FiEye,
  FiEyeOff,
  FiCheckCircle,
  FiTrendingUp,
  FiFileText,
  FiArrowDownCircle,
  FiTag,
  FiStar,
  FiLock,
  FiUsers,
  FiTrash2,
  FiEdit2,
  FiClock,
} from "react-icons/fi";
import {
  FaDollarSign,
  FaYoutube,
  FaInstagram,
  FaPinterestP,
  FaTiktok,
  FaTwitch,
  FaStar,
} from "react-icons/fa";

function StatsCard({ title, value }) {
  const icons = {
    "Total Listings": (
      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
        <FiEye className="text-indigo-600" />
      </div>
    ),
    "Active Listings": (
      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
        <FiCheckCircle className="text-green-600" />
      </div>
    ),
    Sold: (
      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
        <FiTrendingUp className="text-indigo-600" />
      </div>
    ),
    "Total Value": (
      <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
        <FaDollarSign className="text-yellow-600" />
      </div>
    ),
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm px-5 py-5 flex justify-between items-center">
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <h2 className="text-4xl font-bold mt-2">{value}</h2>
      </div>
      {icons[title]}
    </div>
  );
}

function BalanceCard({ title, amount }) {
  const icons = {
    Earned: <FiFileText />,
    Withdrawn: <FiArrowDownCircle />,
    Available: <FiTag />,
  };

  return (
    <div className="border border-gray-200 rounded-lg px-4 py-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="text-gray-500 text-lg">{icons[title]}</div>
        <span className="text-gray-600 text-sm">{title}</span>
      </div>
      <span className="text-xl font-semibold text-gray-800">{amount}</span>
    </div>
  );
}

function ListingCard({ icon, title, username, followers, engagement, price, status }) {
  const [favorite, setFavorite] = useState(false);
  const [hidden, setHidden] = useState(false);

  const statusColor = {
    Active: "text-green-600",
    Pending: "text-gray-500",
    Sold: "text-indigo-600",
  };

  return (
    <div
      tabIndex={0}
      className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 px-6 py-4 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none"
    >
      <div className="flex justify-between items-start">
        <div className="flex gap-3 flex-1">
          <div className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
            {icon === "youtube" && <FaYoutube className="text-red-600 text-2xl" />}
            {icon === "instagram" && <FaInstagram className="text-pink-600 text-2xl" />}
            {icon === "pinterest" && <FaPinterestP className="text-red-500 text-2xl" />}
            {icon === "tiktok" && <FaTiktok className="text-black text-2xl" />}
            {icon === "twitch" && <FaTwitch className="text-purple-600 text-2xl" />}
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-[17px] leading-7 text-gray-800">{title}</h2>
            <p className="text-gray-500 text-sm mt-1">{username}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 ml-3">
          <FiLock className="text-gray-500 text-base" />
          <button onClick={() => setFavorite(!favorite)}>
            {favorite ? (
              <FaStar className="text-yellow-400 text-base" />
            ) : (
              <FiStar className="text-gray-500 text-base" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-5 flex justify-between items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <FiUsers />
            {followers}
          </div>
          <div className="flex items-center gap-2 text-gray-600 text-sm">
            <FiTrendingUp />
            {engagement}
          </div>
        </div>
        <div className={`flex items-center gap-1 text-sm font-medium ${statusColor[status]}`}>
          {status === "Active" && <FiCheckCircle />}
          {status === "Pending" && <FiClock />}
          {status === "Sold" && <FaDollarSign className="text-xs" />}
          <span>{status.toLowerCase()}</span>
        </div>
      </div>

      <div className="my-4 border-t border-gray-200"></div>

      <div className="flex justify-between items-center">
        <h1 className="text-[42px] font-bold leading-none">{price}</h1>
        <div className="flex gap-2">
          <button className="border border-gray-300 rounded-xl p-2.5 hover:bg-gray-100 transition">
            <FiTrash2 className="text-lg" />
          </button>
          <button className="border border-gray-300 rounded-xl p-2.5 hover:bg-gray-100 transition">
            <FiEdit2 className="text-lg" />
          </button>
          <button
            onClick={() => setHidden(!hidden)}
            className="border border-gray-300 rounded-xl p-2.5 hover:bg-gray-100 transition"
          >
            {hidden ? <FiEyeOff className="text-lg" /> : <FiEye className="text-lg" />}
          </button>
        </div>
      </div>
    </div>
  );
}

const STATUS_LABEL = { verified: "Active", pending: "Pending", sold: "Sold" };
const money = (n) => `$${Number(n || 0).toLocaleString("en-US")}`;

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login", { state: { from: "/profile" } });
      return;
    }
    (async () => {
      try {
        setListings(await api.get("/api/listings?mine=1"));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading, navigate]);

  const total = listings.length;
  const active = listings.filter((l) => l.status === "verified").length;
  const sold = listings.filter((l) => l.status === "sold").length;
  const totalValue = listings
    .filter((l) => l.status !== "sold")
    .reduce((sum, l) => sum + Number(l.price || 0), 0);
  const earned = listings
    .filter((l) => l.status === "sold")
    .reduce((sum, l) => sum + Number(l.price || 0), 0);

  return (
    <div className="min-h-screen bg-[#f8f8fb]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Listings</h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage your social media account listings
            </p>
          </div>
          <Link
            to="/sell"
            className="w-full sm:w-auto text-center bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-lg transition"
          >
            + New Listing
          </Link>
        </div>
      </div>

      <div className="max-w-[1500px] mx-auto px-6 lg:px-8 pb-16">
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Total Listings" value={String(total)} />
          <StatsCard title="Active Listings" value={String(active)} />
          <StatsCard title="Sold" value={String(sold)} />
          <StatsCard title="Total Value" value={money(totalValue)} />
        </div>

        <div className="mt-6 bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BalanceCard title="Earned" amount={money(earned)} />
            <BalanceCard title="Withdrawn" amount="$0.00" />
            <BalanceCard title="Available" amount={money(earned)} />
          </div>
        </div>

        {loading && <p className="mt-8 text-gray-500">Loading…</p>}
        {error && <p className="mt-8 text-red-600">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <div className="mt-8 bg-white border border-gray-200 rounded-2xl p-10 text-center">
            <p className="text-gray-600 mb-4">You haven't listed any accounts yet.</p>
            <Link
              to="/sell"
              className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-5 py-2.5 rounded-lg transition"
            >
              Create your first listing
            </Link>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {listings.map((l) => (
            <ListingCard
              key={l.id}
              icon={(l.platform || "").toLowerCase()}
              title={l.title}
              username={l.username}
              followers={`${l.followers || "—"} followers`}
              engagement={`${l.engagement || "0"}% engagement`}
              price={money(l.price)}
              status={STATUS_LABEL[l.status] || "Pending"}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
