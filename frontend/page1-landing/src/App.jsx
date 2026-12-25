import { lazy, Suspense, useEffect } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigationType } from "react-router-dom";
import NavBar from "./components/NavBar";
import LandingPage from "./components/Landing";
import Footer from "./components/Footer";
import ConfirmEmail from "./components/ConfirmEmail";
import { useAuth } from "./context/AuthContext";

const MarketplacePage = lazy(() => import("./pages/Marketplace"));
const ListingDetailsPage = lazy(() => import("./pages/ListingDetails"));
const SellPage = lazy(() => import("./pages/Sell"));
const ProfilePage = lazy(() => import("./pages/Profile"));
const LoginPage = lazy(() => import("./pages/Login"));
const SignupPage = lazy(() => import("./pages/Signup"));
const OffersPage = lazy(() => import("./pages/Offers"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPassword"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPassword"));
const VerifyEmailPage = lazy(() => import("./pages/VerifyEmail"));
const TermsPage = lazy(() => import("./pages/Terms"));
const PrivacyPage = lazy(() => import("./pages/Privacy"));
const AdminPage = lazy(() => import("./pages/Admin"));

const BARE_PAGES = ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email"];

function ProtectedRoute({ children, admin = false }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <p className="shell py-14" role="status">Loading session…</p>;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (admin && user.role !== "admin") return <p className="shell py-14">Admin access required.</p>;
  return children;
}

function NotFound() {
  return (
    <div className="shell pb-12 pt-10 sm:pt-14">
      <h1 className="heading">Page not found</h1>
      <Link to="/marketplace" className="cut-button mt-8 h-12">Go to marketplace</Link>
    </div>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const bare = BARE_PAGES.includes(pathname);
  const home = pathname === "/";
  const navigationType = useNavigationType();

  // New pages open at the top. Back and Forward keep the browser's own position.
  useEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    <div className="paper flex min-h-screen flex-col">
      {!bare && <NavBar />}
      <main className={bare || home ? "flex-1" : "flex-1 pt-[72px]"}>
        {!bare && !home && <ConfirmEmail />}
        <Suspense fallback={<p className="shell py-14" role="status">Loading…</p>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/marketplace/:id" element={<ListingDetailsPage />} />
            <Route path="/sell" element={<ProtectedRoute><SellPage /></ProtectedRoute>} />
            <Route path="/dashboard" element={<Navigate to="/profile" replace />} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/offers" element={<ProtectedRoute><OffersPage /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!bare && <Footer />}
    </div>
  );
}
