import { useState } from "react";
import { useStore } from "../store";

export default function Login() {
  const { authenticate } = useStore();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try { await authenticate(mode, email, password); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="auth">
      <form className="panel form" onSubmit={submit}>
        <h1 className="brand">Finlytics</h1>
        <p className="muted">{mode === "login" ? "Log in to see your finances." : "Create an account to get started."}</p>
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password<input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p className="bad" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
        <button type="button" className="ghost" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "New here? Create an account" : "Have an account? Log in"}
        </button>
      </form>
    </div>
  );
}
