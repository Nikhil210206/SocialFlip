import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/apiClient";
import { useApiData } from "../lib/useApiData";

// Shown to signed-in people until they confirm their email, when the site can send email.
export default function ConfirmEmail() {
  const { user } = useAuth();
  const waiting = Boolean(user) && !user.emailVerified;
  const { data } = useApiData(waiting ? "/api/config" : null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (!waiting || !data?.emailEnabled) return null;

  async function resend() {
    setBusy(true);
    try {
      setMessage((await api.post("/api/auth/resend-verification")).message);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell pt-6">
      <p className="notice break-words" role="status">
        Confirm your email before you sell or make an offer. We sent a link to {user.email}.{" "}
        {message || <button type="button" disabled={busy} onClick={resend} className="text-link">Send it again</button>}
      </p>
    </div>
  );
}
