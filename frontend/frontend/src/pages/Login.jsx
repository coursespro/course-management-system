import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand"><div className="brand-mark light">C<span>F</span></div><strong>CourseFlow</strong></div>
        <div className="visual-copy">
          <span className="eyebrow light-text">COURSES MANAGEMENT SYSTEM</span>
          <h1>Make every<br /><em>learning hour</em><br />count.</h1>
          <p>One connected workspace for courses, people and teaching progress.</p>
          <div className="visual-lines"><span /><span /><span /></div>
        </div>
        <div className="visual-footer">PLAN BETTER. TEACH SMARTER. GROW TOGETHER.</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><div className="brand-mark">C<span>F</span></div><strong>CourseFlow</strong></div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your<br />workspace</h2>
          <p className="muted">Enter your account details to continue.</p>
          {error && <div className="alert error" role="alert">{error}</div>}
          <form onSubmit={submit} className="form-stack">
            <label>Email address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@college.edu" autoComplete="email" required /></label>
            <label>Password<input type="password" name="password" value={form.password} onChange={update} placeholder="Enter your password" autoComplete="current-password" required /></label>
            <button className="primary-button full" disabled={busy}>{busy ? "Signing in..." : "Sign in"} <span>→</span></button>
          </form>
          <p className="auth-switch">New to CourseFlow? <Link to="/register">Create an account</Link></p>
          <div className="auth-note"><span>🔒</span> Your account is protected by secure authentication.</div>
        </div>
      </section>
    </main>
  );
}