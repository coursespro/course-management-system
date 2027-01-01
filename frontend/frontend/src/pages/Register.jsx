import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const result = await register(form);
      setMessage(result?.message || "Registration request completed. You can now sign in if your account was created.");
      setTimeout(() => navigate("/login"), 1200);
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
          <span className="eyebrow light-text">YOUR WORKSPACE STARTS HERE</span>
          <h1>Bring your<br /><em>courses</em> into<br />focus.</h1>
          <p>Organise course information and keep your academic workflow connected.</p>
          <div className="visual-lines"><span /><span /><span /></div>
        </div>
        <div className="visual-footer">PLAN BETTER. TEACH SMARTER. GROW TOGETHER.</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><div className="brand-mark">C<span>F</span></div><strong>CourseFlow</strong></div>
          <span className="eyebrow">GET STARTED</span>
          <h2>Create your<br />account</h2>
          <p className="muted">Fill in your details to request an account.</p>
          {error && <div className="alert error" role="alert">{error}</div>}
          {message && <div className="alert success" role="status">{message}</div>}
          <form onSubmit={submit} className="form-stack">
            <label>Full name<input name="name" value={form.name} onChange={update} placeholder="Enter your full name" autoComplete="name" required /></label>
            <label>Email address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@college.edu" autoComplete="email" required /></label>
            <label>Password<input type="password" name="password" value={form.password} onChange={update} placeholder="Create a password" autoComplete="new-password" minLength="6" required /></label>
            <button className="primary-button full" disabled={busy}>{busy ? "Creating account..." : "Create account"} <span>→</span></button>
          </form>
          <p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p>
          <div className="auth-note"><span>ⓘ</span> Account roles and access are controlled by the system.</div>
        </div>
      </section>
    </main>
  );
}
