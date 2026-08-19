import { useState } from "react";
import { registerStudent, loginStudent } from "../services/apiService";

const SKILL_OPTIONS = [
  "React","Vue","Angular","Node.js","Spring Boot","Django",
  "Python","Java","JavaScript","TypeScript","MySQL","MongoDB",
  "UI/UX Design","DevOps","Machine Learning","Android","iOS"
];

export default function RegisterPage({ onRegistered, onGoLogin, theme, toggleTheme }) {
  const [form, setForm] = useState({
    name: "", email: "", phone: "",
    skill: "", skill2: "", password: "", confirmPassword: "",
  });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handle    = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleKey = (e) => { if (e.key === "Enter") submit(); };

  const handlePhone = (e) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 10);
    setForm({ ...form, phone: val });
  };

  const passwordStrength = (p) => {
    if (!p) return null;
    if (p.length < 6) return { level: 1, label: "Too short", color: "var(--danger)" };
    if (p.length < 8) return { level: 2, label: "Weak", color: "var(--warn)" };
    const hasUpper = /[A-Z]/.test(p);
    const hasNum   = /[0-9]/.test(p);
    const hasSpec  = /[^a-zA-Z0-9]/.test(p);
    const score = [hasUpper, hasNum, hasSpec].filter(Boolean).length;
    if (score === 0) return { level: 2, label: "Weak", color: "var(--warn)" };
    if (score === 1) return { level: 3, label: "Fair", color: "#f59e0b" };
    if (score === 2) return { level: 4, label: "Good", color: "var(--accent2)" };
    return { level: 5, label: "Strong", color: "var(--accent)" };
  };

  const pwStrength = passwordStrength(form.password);

  const submit = async () => {
    const { name, email, phone, skill, password, confirmPassword } = form;
    if (!name || !email || !skill || !password)
      return setError("Please fill in all required fields.");
    if (!/\S+@\S+\.\S+/.test(email))
      return setError("Enter a valid email address.");
    if (phone && phone.length !== 10)
      return setError("Phone number must be exactly 10 digits.");
    if (password.length < 6)
      return setError("Password must be at least 6 characters.");
    if (password !== confirmPassword)
      return setError("Passwords do not match.");

    setLoading(true); setError("");

    const skillValue = form.skill2 ? `${form.skill}, ${form.skill2}` : form.skill;
    const payload = {
      name, email,
      phone: phone ? `+91${phone}` : "",
      skill: skillValue,
      password,
    };

    try {
      const data = await registerStudent(payload);
      setLoading(false);
      onRegistered(data);
    } catch (e) {
      setLoading(false);
      const msg = e.message.toLowerCase().includes("exist") || e.message.toLowerCase().includes("409")
        ? "An account with this email already exists."
        : "Registration failed. Please check your data and try again.";
      setError(msg);
    }
  };

  const EyeIcon = ({ visible }) => visible ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
  );

  return (
    <div className="login-page" data-theme={theme}>

      {/* LEFT HERO */}
      <div className="login-hero">
        <div className="login-hero-content">
          <div className="login-brand">Collab<span>Hub</span></div>
          <div className="login-brand-sub">
            Start building with fellow students.<br />
            Create your profile and join the movement.
          </div>

          <div className="login-feature">
            <div className="login-feature-icon teal">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div>
              <h3>Showcase Your Skills</h3>
              <p>Let others know what you’re great at</p>
            </div>
          </div>

          <div className="login-feature">
            <div className="login-feature-icon indigo">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div>
              <h3>Connect &amp; Collaborate</h3>
              <p>Join teams and contribute to exciting projects</p>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT FORM */}
      <div className="login-form-container">
        <button onClick={toggleTheme} title="Toggle theme" className="theme-toggle">
          {theme === "dark" ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          )}
        </button>

        <div className="login-form">
          <div className="login-tabs">
            <button onClick={onGoLogin} className="login-tab">Sign In</button>
            <button className="login-tab active">Create Account</button>
          </div>

          <h1>Create your account</h1>
          <p className="page-sub">Join a community of student builders and creators.</p>

          {error && <div className="error-banner">{error}</div>}

          <div className="form-grid">
            <input name="name" placeholder="Full Name *" value={form.name} onChange={handle} />
            <input name="email" type="email" placeholder="Email Address *" value={form.email} onChange={handle} />
            <input name="phone" placeholder="Phone (10 digits, optional)" value={form.phone} onChange={handlePhone} />
            <select name="skill" value={form.skill} onChange={handle}>
              <option value="" disabled>Primary Skill *</option>
              {SKILL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <select name="skill2" value={form.skill2} onChange={handle}>
              <option value="" disabled>Secondary Skill (optional)</option>
              {SKILL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>

            <div className="password-wrapper">
              <input
                name="password" type={showPass ? "text" : "password"} placeholder="Password *"
                value={form.password} onChange={handle} onKeyDown={handleKey}
              />
              <button type="button" onClick={() => setShowPass(s => !s)}><EyeIcon visible={showPass} /></button>
            </div>

            {pwStrength && (
              <div className="pw-strength">
                <div className="pw-strength-bar-bg">
                  <div className="pw-strength-bar" style={{ width: `${pwStrength.level * 20}%`, background: pwStrength.color }}></div>
                </div>
                <span style={{ color: pwStrength.color }}>{pwStrength.label}</span>
              </div>
            )}

            <div className="password-wrapper">
              <input
                name="confirmPassword" type={showConfirm ? "text" : "password"} placeholder="Confirm Password *"
                value={form.confirmPassword} onChange={handle} onKeyDown={handleKey}
              />
              <button type="button" onClick={() => setShowConfirm(s => !s)}><EyeIcon visible={showConfirm} /></button>
            </div>
          </div>

          <button className="btn-primary" onClick={submit} disabled={loading}>
            {loading ? "Creating Account…" : "Create Account"}
          </button>

          <p className="form-footer-note">
            By creating an account you agree to our terms of service.
          </p>
        </div>
      </div>
    </div>
  );
}
