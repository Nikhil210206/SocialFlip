import { Routes, Route, useLocation } from 'react-router-dom'
import NavBar from './components/NavBar'
import LandingPage from './components/Landing'
import Footer from './components/Footer'

import MarketplacePage from './pages/Marketplace'
import ListingDetailsPage from './pages/ListingDetails'
import MessagesPage from './pages/Messages'
import SellPage from './pages/Sell'
import DashboardPage from './pages/Dashboard'
import ProfilePage from './pages/Profile'
import OrdersPage from './pages/Orders'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import AdminPage from './pages/Admin'

function App() {
  const location = useLocation();
  const hideNavAndFooter =
    location.pathname.startsWith('/dashboard') ||
    location.pathname === '/login' ||
    location.pathname === '/signup';

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNavAndFooter && <NavBar />}
      <main className={`flex-1 ${!hideNavAndFooter ? "pt-[72px] lg:pt-[88px]" : ""}`}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/marketplace/:id" element={<ListingDetailsPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/sell" element={<SellPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      {!hideNavAndFooter && <Footer />}
    </div>
  )
}

export default App;
