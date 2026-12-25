import { lazy, Suspense } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar";
import LandingPage from "./components/Landing";
import Footer from "./components/Footer";
import { useAuth } from "./context/AuthContext";

const MarketplacePage = lazy(() => import("./pages/Marketplace"));
const ListingDetailsPage = lazy(() => import("./pages/ListingDetails"));
const SellPage = lazy(() => import("./pages/Sell"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const LoginPage = lazy(() => import("./pages/Login"));
const SignupPage = lazy(() => import("./pages/Signup"));
const AdminPage = lazy(() => import("./pages/Admin"));

function ProtectedRoute({ children, admin = false }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <p className="p-8" role="status">Loading session…</p>;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (admin && user.role !== "admin") return <p className="p-8">Admin access required.</p>;
  return children;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/marketplace" className="mt-4 inline-block text-indigo-700">Go to marketplace</Link>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const bare = pathname === "/login" || pathname === "/signup";

  return (
    <div className="flex min-h-screen flex-col">
      {!bare && <NavBar />}
      <main className={bare ? "flex-1" : "flex-1 pt-[72px] lg:pt-[88px]"}>
        <Suspense fallback={<p className="p-8" role="status">Loading…</p>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/marketplace/:id" element={<ListingDetailsPage />} />
            <Route path="/sell" element={<ProtectedRoute><SellPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<Navigate to="/profile" replace />} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!bare && <Footer />}
    </div>
  );
}
