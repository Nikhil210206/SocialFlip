import { useEffect, useState } from "react";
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

    // On Home the bar takes the colour of the drawing until it has scrolled away.
    const [overHero, setOverHero] = useState(true);
    useEffect(() => {
        if (location.pathname !== "/") return;
        const update = () => {
            const hero = document.querySelector(".market-hero");
            setOverHero(!!hero && hero.getBoundingClientRect().bottom > 110);
        };
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, [location.pathname]);
    const onDrawing = location.pathname === "/" && overHero && !isMobileMenuOpen;

    const links = [...BASE_LINKS];
    if (user) links.push({ name: "My listings", path: "/profile" }, { name: "My offers", path: "/offers" });
    if (user?.role === "admin") links.push({ name: "Admin", path: "/admin" });
    const [logoutError, setLogoutError] = useState("");

    const handleLogout = async () => {
        setLogoutError("");
        try {
            await logout(() => navigate("/"));
            setIsMobileMenuOpen(false);
        } catch {
            setLogoutError("Could not log out. Try again.");
        }
    };

    return (
        <nav className={"navbar" + (onDrawing ? " over-hero" : "")}>
            {logoutError && <p role="alert" className="absolute top-full right-4 notice error">{logoutError}</p>}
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
                        <span className="hidden lg:inline mr-3 text-ink/65">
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
                <div className="mobile-menu absolute top-[72px] left-0 w-full z-40 flex flex-col items-start gap-4 bg-white px-[var(--gutter)] py-6 lg:hidden">
                    {links.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className="font-sign text-[32px] leading-none"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    {user ? (
                        <button
                            onClick={handleLogout}
                            className="cut-button mt-2 h-12"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="cut-button mt-2 h-12"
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
