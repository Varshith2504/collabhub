import { useState } from "react";
import { loginStudent } from "../services/apiService";

export default function LoginPage({ onLogin, onGoRegister, theme, toggleTheme }) {
  const [form, setForm]     = useState({ email: "", password: "" });
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handle    = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleKey = (e) => { if (e.key === "Enter") submit(); };

  const submit = async () => {
    if (!form.email || !form.password) return setError("Please fill in all fields.");
    setLoading(true); setError("");
    try {
      const data = await loginStudent(form.email, form.password);
      setLoading(false);
      onLogin(data); 
    } catch (e) {
      setLoading(false);
      const msg = e.message.toLowerCase().includes("unauthorized") || e.message.toLowerCase().includes("401")
        ? "Incorrect email or password."
        : e.message.toLowerCase().includes("not found") || e.message.toLowerCase().includes("404")
        ? "Account not found. Please register."
        : "Login failed. Check your connection or try again.";
      setError(msg);
    }
  };

  const justVerified =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("verified") === "true";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 h-screen font-sans" data-theme={theme}>

      {/* ── LEFT HERO ── */}
      <div className="hidden md:flex flex-col justify-center items-center bg-gray-900 text-white p-12 relative overflow-hidden">
        <div className="z-10 w-full max-w-md">
          <div className="text-4xl font-bold mb-2">
            Collab<span className="text-teal-400">Hub</span>
          </div>
          <div className="text-lg text-gray-300 mb-10">
            Connect with student builders.<br />
            Form your dream team. Ship together.
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="bg-teal-500/20 text-teal-400 p-2 rounded-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-white">Discover Projects</h3>
                <p className="text-gray-400">Browse real ideas built by students like you</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-indigo-500/20 text-indigo-400 p-2 rounded-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-white">Find Teammates</h3>
                <p className="text-gray-400">Match with people whose skills complement yours</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-red-500/20 text-red-400 p-2 rounded-lg">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-white">Build &amp; Learn</h3>
                <p className="text-gray-400">Ship projects that matter for your portfolio</p>
              </div>
            </div>
          </div>
        </div>

        {/* Floating stat cards */}
        <div className="absolute top-1/4 -left-10 bg-gray-800/50 backdrop-blur-sm p-3 rounded-lg border border-gray-700/50 shadow-lg -rotate-12">
          <div className="text-xs text-gray-400">Trending</div>
          <div className="text-white font-bold">AI Study Buddy</div>
        </div>
        <div className="absolute bottom-1/4 -right-10 bg-gray-800/50 backdrop-blur-sm p-3 rounded-lg border border-gray-700/50 shadow-lg rotate-12">
          <div className="text-xs text-gray-400">New Members</div>
          <div className="text-white font-bold">+12 this week</div>
        </div>

        {/* Decorative grid lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[.03] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      {/* ── RIGHT FORM PANEL ── */}
      <div className="bg-white dark:bg-gray-950 text-gray-800 dark:text-gray-200 flex flex-col justify-center p-6 sm:p-12 w-full relative">
        <button onClick={toggleTheme} title="Toggle theme" className="absolute top-6 right-6 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors">
          {theme === "dark" ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
          )}
        </button>

        <div className="w-full max-w-sm mx-auto">
          <div className="flex border-b border-gray-200 dark:border-gray-700 mb-8">
            <button className="flex-1 py-3 text-center font-semibold border-b-2 border-blue-500 text-blue-500">Sign In</button>
            <button onClick={onGoRegister} className="flex-1 py-3 text-center font-semibold text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors">Create Account</button>
          </div>

          <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Sign in to continue building great things.</p>

          {justVerified && (
            <div className="bg-green-100 dark:bg-green-900/50 border border-green-400 dark:border-green-600 text-green-700 dark:text-green-300 px-4 py-3 rounded-lg mb-6 text-sm">
              Email verified. You can now sign in.
            </div>
          )}

          {error && (
            <div className="bg-red-100 dark:bg-red-900/50 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-6 text-sm">
              {error}
            </div>
          )}

          <div className="space-y-5">
            <div className="relative">
              <input
                name="email" type="email" placeholder="Email address"
                value={form.email} onChange={handle} onKeyDown={handleKey}
                autoComplete="email"
                className="peer w-full px-4 py-3 bg-gray-100 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg placeholder-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <label className="absolute left-4 -top-2.5 text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-950 px-1 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-blue-600 dark:peer-focus:text-blue-400">Email address</label>
            </div>

            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"} placeholder="Password"
                value={form.password} onChange={handle} onKeyDown={handleKey}
                autoComplete="current-password"
                className="peer w-full px-4 py-3 bg-gray-100 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-lg placeholder-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 pr-12"
              />
              <label className="absolute left-4 -top-2.5 text-xs text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-950 px-1 transition-all peer-placeholder-shown:text-base peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-xs peer-focus:text-blue-600 dark:peer-focus:text-blue-400">Password</label>
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                {showPass ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          <button
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg mt-8 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            onClick={submit}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in…
              </>
            ) : "Sign In"}
          </button>

          <div className="flex items-center my-6">
            <hr className="flex-grow border-t border-gray-300 dark:border-gray-700" />
            <span className="mx-4 text-sm text-gray-500">or</span>
            <hr className="flex-grow border-t border-gray-300 dark:border-gray-700" />
          </div>

          <button
            className="w-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-bold py-3 px-4 rounded-lg transition-colors"
            onClick={onGoRegister}
          >
            Create a new account
          </button>

          <p className="text-center mt-8 text-xs text-gray-500 dark:text-gray-400">
            By signing in you agree to our terms of service.
          </p>
        </div>
      </div>
    </div>
  );
}