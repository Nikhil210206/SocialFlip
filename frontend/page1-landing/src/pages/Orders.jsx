import { FaYoutube, FaInstagram, FaTiktok, FaTwitch, FaPinterestP } from "react-icons/fa";
import { FiCheckCircle, FiDollarSign, FiChevronDown } from "react-icons/fi";

function PlatformIcon({ platform }) {
  const map = {
    youtube: <FaYoutube className="text-red-600 text-2xl" />,
    instagram: <FaInstagram className="text-pink-600 text-2xl" />,
    tiktok: <FaTiktok className="text-black text-2xl" />,
    twitch: <FaTwitch className="text-purple-600 text-2xl" />,
    pinterest: <FaPinterestP className="text-red-500 text-2xl" />,
  };
  return (
    <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
      {map[platform] || null}
    </div>
  );
}

function Badge({ type, label }) {
  const styles =
    type === "verified"
      ? "bg-green-50 text-green-700 border-green-200"
      : "bg-indigo-50 text-indigo-700 border-indigo-200";
  const Icon = type === "verified" ? FiCheckCircle : FiDollarSign;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${styles}`}>
      <Icon className="text-sm" />
      {label}
    </span>
  );
}

function OrderCard({ platform, title, username, platformText, price, badges = [], date }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm hover:shadow-md transition-all p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex gap-4 flex-1">
        <PlatformIcon platform={platform} />
        <div className="flex-1">
          <h2 className="font-semibold text-[17px] text-gray-800 leading-6">{title}</h2>
          <p className="text-gray-500 text-sm mt-1">
            {username} &bull; {platformText}
          </p>
          {badges.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {badges.map((b, i) => (
                <Badge key={i} type={b.type} label={b.label} />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between md:flex-col md:items-end gap-3 md:min-w-[200px]">
        <div className="text-right">
          <div className="text-2xl font-bold text-gray-900">{price}</div>
          <div className="text-xs text-gray-400 uppercase tracking-wide">USD</div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition">
            <FiChevronDown className="text-base" />
            View Credentials
          </button>
          <span className="text-xs text-gray-400">{date}</span>
        </div>
      </div>
    </div>
  );
}

const ORDERS = [
  {
    platform: "youtube",
    title: "Tech YouTube Channel with 120k Subscribers",
    username: "@TechSavvyAlex",
    platformText: "Youtube",
    price: "$2,500",
    badges: [
      { type: "verified", label: "Verified" },
      { type: "monetized", label: "Monetized" },
    ],
    date: "Credential Purchased: Nov 7, 2025",
  },
  {
    platform: "instagram",
    title: "Travel Instagram Page with 50k Followers",
    username: "@wanderlust.sophia",
    platformText: "Instagram",
    price: "$2,500",
    badges: [],
    date: "Credential Purchased: Nov 10, 2025",
  },
];

export default function OrdersPage() {
  return (
    <div className="min-h-screen bg-[#f8f8fb]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">My Orders</h1>
        <p className="text-sm text-gray-500 mb-8">
          Accounts you've purchased. Credentials are emailed after checkout.
        </p>
        <div className="flex flex-col gap-4">
          {ORDERS.map((o, i) => (
            <OrderCard key={i} {...o} />
          ))}
        </div>
      </div>
    </div>
  );
}
