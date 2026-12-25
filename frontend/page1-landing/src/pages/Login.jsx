import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { useApiData } from "../lib/useApiData";

export default function LoginPage() {
  const { login, sessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const config = useApiData("/api/config");
  const from = location.state?.from;
  const redirectTo = /^\/(sell|profile|offers|admin|marketplace\/[a-f0-9]{24})$/i.test(from) ? from : "/marketplace";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      navigate(redirectTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Log in">
      {location.state?.passwordChanged && !error && (
        <p role="status" className="notice mb-6">Your password is changed. Log in with the new one.</p>
      )}
      {sessionExpired && !location.state?.passwordChanged && !error && (
        <p role="status" className="notice mb-6">
          Your session expired. Please log in again.
        </p>
      )}
      {error && (
        <p role="alert" className="notice error mb-6">{error}</p>
      )}

      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="font-medium">Email</label>
          <input
            type="email"
            id="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="field mt-1.5"
          />
        </div>
        <div>
          <label htmlFor="password" className="font-medium">Password</label>
          <input
            type="password"
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="field mt-1.5"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="cut-button h-12 w-full"
        >
          {busy ? "Logging in…" : "Log in"}
        </button>
      </form>

      {config.data?.emailEnabled && (
        <p className="mt-6"><Link to="/forgot-password" className="text-link">Forgot your password?</Link></p>
      )}
      <p className={config.data?.emailEnabled ? "mt-2" : "mt-6"}>
        No account?{" "}
        <Link to="/signup" className="text-link">
          Sign up
        </Link>
      </p>
    </AuthLayout>
  );
}
