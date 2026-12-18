import { useState } from "react";
import { Link } from "react-router-dom";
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

const PROFILE_LISTINGS = [
  { icon: "youtube", title: "Tech YouTube Channel with 120k Subscribers", username: "@TechSavvyAlex", followers: "120.0K followers", engagement: "4% engagement", price: "$7,500", status: "Active" },
  { icon: "instagram", title: "Travel Instagram Page with 50k Followers", username: "@wanderlust.sophia", followers: "50.0K followers", engagement: "3% engagement", price: "$2,800", status: "Active" },
  { icon: "pinterest", title: "Fashion Pinterest Board with 90k Monthly Views", username: "@stylebyalex", followers: "15.0K followers", engagement: "4% engagement", price: "$950", status: "Active" },
  { icon: "tiktok", title: "Fitness TikTok with 300k Followers", username: "@fitwithdavid", followers: "300.0K followers", engagement: "5% engagement", price: "$12,000", status: "Pending" },
  { icon: "twitch", title: "Music Twitch Channel with 20k Followers", username: "@SophiaBeats", followers: "20.0K followers", engagement: "6% engagement", price: "$3,800", status: "Sold" },
];

export default function ProfilePage() {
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
          <StatsCard title="Total Listings" value="5" />
          <StatsCard title="Active Listings" value="3" />
          <StatsCard title="Sold" value="1" />
          <StatsCard title="Total Value" value="$27,050" />
        </div>

        <div className="mt-6 bg-white border border-gray-200 rounded-xl shadow-sm p-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BalanceCard title="Earned" amount="$0.00" />
            <BalanceCard title="Withdrawn" amount="$0.00" />
            <BalanceCard title="Available" amount="$0.00" />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {PROFILE_LISTINGS.map((l, i) => (
            <ListingCard key={i} {...l} />
          ))}
        </div>
      </div>
    </div>
  );
}
