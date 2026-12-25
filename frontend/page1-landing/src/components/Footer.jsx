import { Link } from "react-router-dom";
import logo from "../assets/logo.svg";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-slate-200">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
        <Link to="/"><img src={logo} alt="SocialFlip home" className="h-9" /></Link>
        <nav aria-label="Footer" className="flex gap-5 text-sm text-slate-700">
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/sell">Submit a listing</Link>
        </nav>
      </div>
    </footer>
  );
}
