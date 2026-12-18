import { useState, useEffect, useMemo } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Code2,
  Shield,
  Fingerprint,
  Loader2,
  BarChart3,
  Trophy,
  Flame,
  Sparkles,
} from "lucide-react";
import { loginUser } from "../services/authService";
import { useAuth } from "../context/AuthContext";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import ThemeToggle from "../components/ui/ThemeToggle";

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || "";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "";
const HAS_DEMO = Boolean(DEMO_EMAIL && DEMO_PASSWORD);

const REMEMBER_EMAIL_KEY = "rememberedEmail";
const LAST_NAME_KEY = "lastLoginName";
const ACCENT_MARK =
  "linear-gradient(135deg, var(--accent), color-mix(in srgb, var(--accent) 70%, #0f172a))";

const HIGHLIGHTS = [
  {
    icon: BarChart3,
    title: "Rating analytics",
    copy: "See contest deltas, solve volume, and where the graph is moving.",
  },
  {
    icon: Trophy,
    title: "Contest board",
    copy: "Upcoming Codeforces rounds sit next to your rated history.",
  },
  {
    icon: Flame,
    title: "Streaks that stick",
    copy: "Keep the daily solve habit visible after every session.",
  },
];

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, saveToken, isAuthenticated, loading: authLoading } = useAuth();

  const redirectTo = location.state?.from?.pathname || "/dashboard";
  const flashMessage = location.state?.message || "";

  const [form, setForm] = useState(() => ({
    email: localStorage.getItem(REMEMBER_EMAIL_KEY) || "",
    password: "",
  }));
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    () => Boolean(localStorage.getItem(REMEMBER_EMAIL_KEY))
  );
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [touched, setTouched] = useState({});
  const [lastName] = useState(() => localStorage.getItem(LAST_NAME_KEY) || "");

  useEffect(() => {
    if (flashMessage) {
      toast.info(flashMessage);
    }
  }, [flashMessage]);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate, redirectTo]);

  const greeting = useMemo(() => {
    if (lastName) return `Welcome back, ${lastName}`;
    return "Welcome back";
  }, [lastName]);

  const emailValid = useMemo(() => {
    if (!form.email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  }, [form.email]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    if (name === "email") setEmailError("");
    if (name === "password") setPasswordError("");
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));

    if (name === "email" && value) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        setEmailError("Please enter a valid email address");
      }
    }
  };

  const validate = () => {
    const errors = {};
    if (!form.email) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = "Please enter a valid email address";
    }
    if (!form.password) {
      errors.password = "Password is required";
    } else if (form.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    }
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    setTouched({ email: true, password: true });
    const { isValid, errors } = validate();
    if (!isValid) {
      setEmailError(errors.email || "");
      setPasswordError(errors.password || "");
      toast.error("Please fix the errors before continuing");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await loginUser({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (typeof login === "function") {
        login(data.token, data.user);
      } else {
        saveToken(data.token);
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      }

      if (rememberMe) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, form.email.trim().toLowerCase());
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }

      const name = data.user?.name;
      if (name) localStorage.setItem(LAST_NAME_KEY, name);

      toast.success(
        name ? `Welcome back, ${name.split(" ")[0]}!` : "Welcome back!"
      );
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const message =
        err.response?.data?.message ||
        (!err.response
          ? "Cannot reach CodeTrack. Check that the API is running."
          : status === 500
            ? "Server error. Please try again later."
            : "Login failed. Please try again.");

      if (status === 403 && /verify/i.test(message)) {
        toast.info("Verify your email to continue");
        navigate("/verify-email", {
          state: { email: form.email.trim().toLowerCase() },
          replace: true,
        });
        return;
      }

      setError(message);
      toast.error(message);
      setForm((prev) => ({ ...prev, password: "" }));
      setShowPassword(false);
      if (status === 400 || status === 401) {
        setPasswordError("Invalid credentials");
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    if (!HAS_DEMO) {
      toast.message("No demo account configured", {
        description: "Create an account to start tracking contests and rating.",
      });
      return;
    }
    setForm({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    setTouched({ email: true, password: true });
    setEmailError("");
    setPasswordError("");
    setError("");
    toast.info("Demo credentials loaded — hit Sign in");
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    toast.message("Password reset coming soon", {
      description:
        "For now, register a new account or contact support if you're locked out.",
      action: {
        label: "Register",
        onClick: () => navigate("/register"),
      },
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--accent)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between px-12 py-10 text-white">
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(160deg, #0b1220 0%, #111827 42%, color-mix(in srgb, var(--accent) 42%, #0f172a) 100%)",
            }}
          />
          <div
            className="pointer-events-none absolute -left-16 top-24 h-72 w-72 rounded-full blur-3xl opacity-50"
            style={{ background: "rgb(var(--accent-rgb) / 0.45)" }}
          />
          <div className="pointer-events-none absolute bottom-0 right-0 h-80 w-80 rounded-full bg-white/5 blur-3xl" />
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgb(255 255 255 / 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 0.06) 1px, transparent 1px)",
              backgroundSize: "42px 42px",
            }}
          />

          <Link to="/" className="relative z-10 inline-flex items-center gap-3">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg"
              style={{
                background: ACCENT_MARK,
              }}
            >
              <Code2 className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Code<span style={{ color: "var(--accent)" }}>Track</span>
            </span>
          </Link>

          <div className="relative z-10 max-w-lg space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200">
              <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              Competitive programming, tracked in one place
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-semibold leading-tight tracking-tight">
                Sign in and pick up the rating graph where you left off.
              </h2>
              <p className="max-w-md text-sm leading-6 text-slate-300">
                CodeTrack keeps Codeforces rating, contests, and streaks together
                so the next session starts with context, not a blank dashboard.
              </p>
            </div>
            <ul className="space-y-3">
              {HIGHLIGHTS.map(({ icon: Icon, title, copy }) => (
                <li
                  key={title}
                  className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <span
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: "rgb(var(--accent-rgb) / 0.18)" }}
                  >
                    <Icon className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{title}</span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-300">
                      {copy}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-xs text-slate-400">
            JWT session · email verification · Codeforces sync
          </p>
        </aside>

        <main className="relative flex flex-col px-4 py-6 sm:px-8 lg:px-12">
          <div className="mb-8 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm font-semibold lg:invisible"
            >
              <span
                className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                style={{
                  background: ACCENT_MARK,
                }}
              >
                <Code2 className="h-4 w-4" />
              </span>
              Code<span style={{ color: "var(--accent)" }}>Track</span>
            </Link>
            <ThemeToggle
              variant="icon"
              className="border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            />
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center pb-10">
            <div className="mb-8">
              <div
                className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-white lg:hidden"
                style={{
                  background: ACCENT_MARK,
                }}
              >
                <LogIn className="h-5 w-5" />
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">{greeting}</h1>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Sign in to track rating, contests, and streaks.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-3.5 dark:border-red-500/30 dark:bg-red-500/10"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                <div>
                  <p className="text-sm font-medium text-red-700 dark:text-red-300">
                    Login failed
                  </p>
                  <p className="mt-0.5 text-xs text-red-600/90 dark:text-red-400">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {HAS_DEMO ? (
              <button
                type="button"
                onClick={fillDemoCredentials}
                disabled={loading}
                className="mb-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 transition-colors hover:border-[var(--accent)]/40 hover:text-slate-900 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white"
              >
                <Fingerprint className="h-4 w-4" style={{ color: "var(--accent)" }} />
                Use demo credentials
                <ArrowRight className="h-4 w-4 opacity-60" />
              </button>
            ) : (
              <div className="mb-5 rounded-2xl border border-dashed border-slate-200 px-3 py-2.5 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                New here?{" "}
                <Link
                  to="/register"
                  className="font-medium hover:underline"
                  style={{ color: "var(--accent)" }}
                >
                  Create an account
                </Link>{" "}
                to sync Codeforces
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="login-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="you@example.com"
                    disabled={loading}
                    autoFocus
                    aria-invalid={touched.email && !!emailError}
                    aria-describedby={
                      touched.email && emailError ? "login-email-error" : undefined
                    }
                    className={`h-12 rounded-2xl border-slate-200 bg-white pl-10 dark:border-slate-700 dark:bg-slate-900 ${
                      touched.email && emailError
                        ? "border-red-400 focus-visible:ring-red-400/30"
                        : touched.email && emailValid
                          ? "border-emerald-400 focus-visible:ring-emerald-400/30"
                          : ""
                    }`}
                  />
                  {touched.email && emailValid && !emailError && (
                    <CheckCircle className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
                  )}
                </div>
                {touched.email && emailError && (
                  <p
                    id="login-email-error"
                    className="mt-1 flex items-center gap-1 text-xs text-red-500"
                  >
                    <AlertCircle className="h-3 w-3" />
                    {emailError}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-300"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-xs font-medium hover:underline"
                    style={{ color: "var(--accent)" }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your password"
                    disabled={loading}
                    autoComplete="current-password"
                    aria-invalid={touched.password && !!passwordError}
                    aria-describedby={
                      touched.password && passwordError
                        ? "login-password-error"
                        : undefined
                    }
                    className={`h-12 rounded-2xl border-slate-200 bg-white pl-10 pr-11 dark:border-slate-700 dark:bg-slate-900 ${
                      touched.password && passwordError
                        ? "border-red-400 focus-visible:ring-red-400/30"
                        : ""
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {touched.password && passwordError && (
                  <p
                    id="login-password-error"
                    className="mt-1 flex items-center gap-1 text-xs text-red-500"
                  >
                    <AlertCircle className="h-3 w-3" />
                    {passwordError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex cursor-pointer select-none items-center gap-2">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                    className="h-4 w-4 rounded border-slate-300 accent-[var(--accent)] dark:border-slate-600"
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400">
                    Remember me
                  </span>
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                  <Shield className="h-3 w-3" />
                  JWT secured
                </span>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full rounded-2xl font-semibold text-white shadow-md disabled:opacity-50"
                style={{
                  background: "var(--accent)",
                  boxShadow: "0 10px 24px rgb(var(--accent-rgb) / 0.28)",
                }}
              >
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in…
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-2">
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </form>

            <div className="mt-6 grid grid-cols-3 gap-2 lg:hidden">
              {HIGHLIGHTS.map(({ icon: Icon, title }) => (
                <div
                  key={title}
                  className="flex flex-col items-center gap-1.5 rounded-2xl bg-white px-2 py-3 text-center shadow-sm ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                >
                  <Icon className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {title.split(" ")[0]}
                  </span>
                </div>
              ))}
            </div>

            <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="font-semibold hover:underline"
                style={{ color: "var(--accent)" }}
              >
                Create one
              </Link>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Login;
