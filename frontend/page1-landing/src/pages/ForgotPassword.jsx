import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { api } from "../lib/apiClient";

export default function ForgotPasswordPage() {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const email = event.currentTarget.elements.email.value;
    setBusy(true);
    setResult(null);
    try {
      const { message } = await api.post("/api/auth/forgot-password", { email });
      setResult({ message, sent: true });
    } catch (error) {
      setResult({ message: error.message, sent: false });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="New password">
      {result && <p role={result.sent ? "status" : "alert"} className={"notice mb-6" + (result.sent ? "" : " error")}>{result.message}</p>}
      {!result?.sent && (
        <form onSubmit={submit} className="space-y-5">
          <p>Type the email you signed up with and we’ll send you a link.</p>
          <div>
            <label htmlFor="email" className="font-medium">Email</label>
            <input type="email" id="email" name="email" autoComplete="email" required className="field mt-1.5" />
          </div>
          <button disabled={busy} className="cut-button h-12 w-full">{busy ? "Sending…" : "Send the link"}</button>
        </form>
      )}
      <p className="mt-6"><Link to="/login" className="text-link">Back to log in</Link></p>
    </AuthLayout>
  );
}
