import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/apiClient";

export default function ResetPasswordPage() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const token = new URLSearchParams(useLocation().hash.slice(1)).get("token");
  const [error, setError] = useState(token ? "" : "This link is not complete. Open it again from your email.");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const password = event.currentTarget.elements.password.value;
    setBusy(true);
    setError("");
    try {
      await api.post("/api/auth/reset-password", { token, password });
      await refresh();
      navigate("/login", { replace: true, state: { passwordChanged: true } });
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="New password">
      {error && <p role="alert" className="notice error mb-6">{error}</p>}
      {token && (
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="password" className="font-medium">New password</label>
            <input type="password" id="password" name="password" autoComplete="new-password" required minLength={15}
              placeholder="At least 15 characters" className="field mt-1.5" />
          </div>
          <button disabled={busy} className="cut-button h-12 w-full">{busy ? "Saving…" : "Save password"}</button>
        </form>
      )}
      <p className="mt-6"><Link to="/forgot-password" className="text-link">Ask for a new link</Link></p>
    </AuthLayout>
  );
}
