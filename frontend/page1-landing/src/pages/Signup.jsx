import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await register(name, email, password);
      navigate("/marketplace");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Sign up">
      {error && (
        <p role="alert" className="notice error mb-6">{error}</p>
      )}

      <form onSubmit={onSubmit} className="space-y-5">
        <div>
          <label htmlFor="name" className="font-medium">Name</label>
          <input
            id="name"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="field mt-1.5"
          />
        </div>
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
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={15}
            className="field mt-1.5"
            placeholder="At least 15 characters"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="cut-button h-12 w-full"
        >
          {busy ? "Creating…" : "Sign up"}
        </button>
      </form>

      <p className="mt-6">
        By signing up you agree to the <Link to="/terms" className="text-link">terms</Link>. The{" "}
        <Link to="/privacy" className="text-link">privacy page</Link> says what we store.
      </p>
      <p className="mt-2">
        Already have an account?{" "}
        <Link to="/login" className="text-link">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
