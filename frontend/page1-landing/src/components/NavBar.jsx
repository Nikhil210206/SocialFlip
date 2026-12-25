import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logo from "../assets/logo.svg";
import { useAuth } from "../context/AuthContext";

const BASE_LINKS = [
    { name: "Home", path: "/" },
    { name: "Marketplace", path: "/marketplace" },
    { name: "Sell", path: "/sell" },
];

export default function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const links = [...BASE_LINKS];
    if (user) links.push({ name: "My listings", path: "/profile" });
    if (user?.role === "admin") links.push({ name: "Admin", path: "/admin" });
    const [logoutError, setLogoutError] = useState("");

    const handleLogout = async () => {
        setLogoutError("");
        try {
            await logout();
            setIsMobileMenuOpen(false);
            navigate("/");
        } catch {
            setLogoutError("Could not log out. Try again.");
        }
    };

    return (
        <nav className="navbar">
            {logoutError && <p role="alert" className="absolute top-full right-4 rounded bg-white p-2 text-red-700 shadow">{logoutError}</p>}
            <div className="logo-container">
                <Link to="/"><img src={logo} alt="flipearn" className="logo" /></Link>
            </div>

            <div className="nav-links-container">
                {links.map((link) => {
                    const isActive = location.pathname === link.path;
                    return (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={`nav-link ${isActive ? "active" : ""}`}
                        >
                            {link.name}
                        </Link>
                    );
                })}
            </div>

            <div className="actions-container">
                {user ? (
                    <>
                        <span className="hidden lg:inline text-sm text-gray-600 mr-2">
                            Hi, {user.name.split(" ")[0]}
                        </span>
                        <button onClick={handleLogout} className="btn-login">Logout</button>
                    </>
                ) : (
                    <Link to="/login" className="btn-login">Login</Link>
                )}
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle navigation" aria-expanded={isMobileMenuOpen} className="btn-hamburger cursor-pointer">
                    {isMobileMenuOpen ? (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    ) : (
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    )}
                </button>
            </div>

            {isMobileMenuOpen && (
                <div className="absolute top-[72px] left-0 w-full bg-white flex flex-col items-center py-6 shadow-md lg:hidden z-40 gap-4 border-t border-gray-100">
                    {links.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className="text-[#1E2939] hover:text-black font-['Rethink_Sans'] text-[18px] font-medium"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    {user ? (
                        <button
                            onClick={handleLogout}
                            className="mt-2 flex items-center justify-center text-white bg-[#615FFF] hover:bg-[#4F39F6] transition-colors rounded-full h-[44px] px-[32px] w-[200px] font-['Rethink_Sans'] font-medium"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="mt-2 flex items-center justify-center text-white bg-[#615FFF] hover:bg-[#4F39F6] transition-colors rounded-full h-[44px] px-[32px] w-[200px] font-['Rethink_Sans'] font-medium"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            Login
                        </Link>
                    )}
                </div>
            )}
        </nav>
    );
}
