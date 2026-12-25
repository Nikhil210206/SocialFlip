import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/apiClient";

export default function VerifyEmailPage() {
  const { refresh } = useAuth();
  const token = new URLSearchParams(useLocation().hash.slice(1)).get("token");
  const [error, setError] = useState(token ? "" : "This link is not complete. Open it again from your email.");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  // Waits for a click, because some mail apps open links on their own.
  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await api.post("/api/auth/verify-email", { token });
      await refresh();
      setDone(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Confirm email">
      {error && <p role="alert" className="notice error mb-6">{error}</p>}
      {done && <p role="status" className="notice mb-6">Your email is confirmed.</p>}
      {done || !token
        ? <Link to="/marketplace" className="cut-button h-12 w-full">Go to marketplace</Link>
        : <button type="button" onClick={confirm} disabled={busy} className="cut-button h-12 w-full">{busy ? "Confirming…" : "Confirm my email"}</button>}
    </AuthLayout>
  );
}
