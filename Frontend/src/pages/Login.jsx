import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */
const API_URL = import.meta.env.VITE_API_URL || "";
const LOGIN_ENDPOINT = `${API_URL}/api/auth/login`;
const REMEMBER_KEY = "collegehub_remembered_email";
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const PATH_LEVELS = ["University", "College", "Department", "Batch"];

const FEATURES = [
  {
    icon: "users",
    title: "Find your batch",
    text: "Connect with classmates and alumni from your own college and department.",
  },
  {
    icon: "briefcase",
    title: "Grow your career",
    text: "Learn from alumni experience and build lasting professional relationships.",
  },
  {
    icon: "chat",
    title: "One community",
    text: "Stay connected with every graduating year, all in one place.",
  },
];

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* Self-contained (chl- prefix): global CSS reset / Tailwind version   */
/* se affect nahi hota, isliye spacing aur design hamesha same dikhta  */
/* ------------------------------------------------------------------ */
const css = `
.chl-page{
  --p:#4f39f6; --p-dark:#3f2bd8; --p-soft:#eef0ff;
  --ink:#0f172a; --muted:#64748b; --line:#e2e8f0;
  position:fixed; inset:0; overflow-y:auto; z-index:1;
  background-color:#f4f5fb;
  background-image:radial-gradient(#dcdff0 1px, transparent 1px);
  background-size:22px 22px;
  color:var(--ink);
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  line-height:1.5; -webkit-font-smoothing:antialiased; text-align:left;
}
.chl-page *, .chl-page *::before, .chl-page *::after{ box-sizing:border-box; }
:where(.chl-page) :is(h1,h2,p,ul,li){ margin:0; padding:0; }
:where(.chl-page) ul{ list-style:none; }
:where(.chl-page) a{ text-decoration:none; }
:where(.chl-page) :is(button,input){ font-family:inherit; }

/* layout */
.chl-split{ min-height:100%; display:block; }
.chl-aside{ display:none; }
.chl-mhead{ display:block; }
@media (min-width:1024px){
  .chl-split{ display:grid; grid-template-columns:1.05fr 1fr; min-height:100vh; }
  .chl-aside{ display:flex; }
  .chl-mhead{ display:none; }
}

/* left brand panel */
.chl-aside{
  position:relative; overflow:hidden; flex-direction:column; justify-content:space-between;
  padding:56px 64px; color:#fff;
  background:linear-gradient(140deg,#1e1b4b 0%,#312e81 48%,#4338ca 100%);
}
.chl-dots{
  position:absolute; inset:0; pointer-events:none;
  background-image:radial-gradient(rgba(255,255,255,.10) 1px, transparent 1px);
  background-size:24px 24px;
  -webkit-mask-image:linear-gradient(to bottom,transparent,#000 25%,#000 75%,transparent);
  mask-image:linear-gradient(to bottom,transparent,#000 25%,#000 75%,transparent);
}
.chl-circle{ position:absolute; border-radius:50%; pointer-events:none; }
.chl-circle--a{ width:360px; height:360px; right:-120px; top:-110px; background:rgba(255,255,255,.06); }
.chl-circle--b{ width:420px; height:420px; left:-140px; bottom:-170px; background:rgba(255,255,255,.05); }
.chl-circle--c{ width:170px; height:170px; right:48px; bottom:130px; border:1px solid rgba(255,255,255,.14); }

.chl-logo{ display:flex; align-items:center; gap:12px; }
.chl-logo-mark{
  width:44px; height:44px; border-radius:12px; background:#fff; color:var(--p);
  display:flex; align-items:center; justify-content:center;
  box-shadow:0 10px 24px -8px rgba(15,23,42,.45);
}
.chl-logo-text{ font-size:24px; font-weight:800; letter-spacing:-0.02em; color:#fff; }

.chl-hero{ position:relative; max-width:520px; }
.chl-hero h2{ font-size:46px; line-height:1.08; font-weight:800; letter-spacing:-0.03em; color:#fff; }
.chl-hero-text{ margin-top:20px; font-size:16.5px; line-height:1.65; color:#c7d2fe; }

.chl-path-label{ margin-top:32px; font-size:13px; font-weight:600; color:#a5b4fc; }
.chl-path{ margin-top:10px; display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
.chl-chip{
  padding:6px 13px; border-radius:999px; font-size:13px; font-weight:600; color:#fff;
  background:rgba(255,255,255,.10); border:1px solid rgba(255,255,255,.18);
}
.chl-path-arrow{ color:#a5b4fc; display:flex; }

.chl-features{ margin-top:36px; display:flex; flex-direction:column; gap:20px; }
.chl-feature{ display:flex; align-items:flex-start; gap:16px; }
.chl-feature-icon{
  width:42px; height:42px; flex:0 0 42px; border-radius:11px; color:#fff;
  display:flex; align-items:center; justify-content:center;
  background:rgba(255,255,255,.10); border:1px solid rgba(255,255,255,.16);
}
.chl-feature-title{ font-size:15px; font-weight:700; color:#fff; }
.chl-feature-text{ margin-top:2px; font-size:14px; line-height:1.55; color:#c7d2fe; }
.chl-copy{ position:relative; font-size:12.5px; color:#a5b4fc; }

/* mobile header */
.chl-mhead{
  position:relative; overflow:hidden; padding:32px 24px 76px; color:#fff;
  background:linear-gradient(140deg,#1e1b4b 0%,#312e81 48%,#4338ca 100%);
}
.chl-mhead-inner{ position:relative; max-width:440px; margin:0 auto; }
.chl-mhead-tag{ margin-top:12px; font-size:14px; font-weight:600; color:#c7d2fe; }

/* right: card */
.chl-main{
  position:relative; display:flex; flex-direction:column; align-items:center; justify-content:center;
  padding:0 16px 40px; margin-top:-44px;
}
@media (min-width:1024px){
  .chl-main{ margin-top:0; min-height:100vh; padding:48px; }
}
.chl-card{
  position:relative; overflow:hidden; width:100%; max-width:440px; background:#fff;
  border:1px solid #e6e8f5; border-radius:22px; padding:36px 28px 28px;
  box-shadow:0 30px 70px -28px rgba(49,46,129,.35), 0 3px 8px rgba(15,23,42,.05);
}
@media (min-width:640px){ .chl-card{ padding:44px 40px 32px; } }
.chl-card::before{
  content:""; position:absolute; left:0; right:0; top:0; height:4px;
  background:linear-gradient(90deg,#4f39f6,#6366f1,#3b82f6);
}
.chl-badge{
  width:52px; height:52px; border-radius:15px; margin-bottom:20px;
  background:var(--p-soft); color:var(--p);
  display:flex; align-items:center; justify-content:center;
}
.chl-title{ font-size:27px; font-weight:800; letter-spacing:-0.02em; color:var(--ink); }
.chl-sub{ margin-top:6px; font-size:14.5px; color:var(--muted); }

.chl-alert{
  margin-top:22px; display:flex; align-items:flex-start; gap:10px;
  padding:12px 14px; border-radius:12px; font-size:14px; line-height:1.45; border:1px solid;
}
.chl-alert svg{ flex:0 0 20px; margin-top:1px; }
.chl-alert--ok{ background:#ecfdf5; border-color:#a7f3d0; color:#065f46; }
.chl-alert--err{ background:#fef2f2; border-color:#fecaca; color:#991b1b; }

.chl-form{ margin-top:26px; display:flex; flex-direction:column; gap:18px; }
.chl-label{ display:block; margin-bottom:7px; font-size:14px; font-weight:600; color:#334155; }
.chl-field{ position:relative; }
.chl-field-icon{
  position:absolute; left:14px; top:50%; transform:translateY(-50%);
  color:#94a3b8; display:flex; pointer-events:none; transition:color .2s;
}
.chl-field:focus-within .chl-field-icon{ color:var(--p); }
.chl-input{
  display:block; width:100%; height:50px; padding:0 16px 0 44px;
  border:1px solid var(--line); border-radius:12px; background:#fff;
  font-size:15px; color:var(--ink); outline:none;
  transition:border-color .2s, box-shadow .2s;
}
.chl-input--pw{ padding-right:50px; }
.chl-input::placeholder{ color:#a0aec0; }
.chl-input:hover{ border-color:#cbd5e1; }
.chl-input:focus{ border-color:var(--p); box-shadow:0 0 0 4px rgba(79,57,246,.15); }
.chl-input.is-invalid{ border-color:#f87171; }
.chl-input.is-invalid:focus{ box-shadow:0 0 0 4px rgba(239,68,68,.15); }
.chl-input:disabled{ background:#f8fafc; cursor:not-allowed; }
.chl-input:-webkit-autofill{
  -webkit-box-shadow:0 0 0 1000px #fff inset; -webkit-text-fill-color:var(--ink);
}
.chl-eye{
  position:absolute; right:7px; top:50%; transform:translateY(-50%);
  width:36px; height:36px; border:0; border-radius:9px; background:transparent;
  color:#94a3b8; display:flex; align-items:center; justify-content:center; cursor:pointer;
  transition:background .2s, color .2s;
}
.chl-eye:hover{ background:#f1f5f9; color:var(--p); }
.chl-eye:focus-visible{ outline:2px solid #a5b4fc; }
.chl-error{ margin-top:6px; font-size:12.5px; font-weight:500; color:#dc2626; }

.chl-row{ display:flex; align-items:center; justify-content:space-between; gap:12px; }
.chl-check{ display:flex; align-items:center; gap:8px; font-size:14px; color:#475569; cursor:pointer; }
.chl-check input{ width:16px; height:16px; margin:0; accent-color:var(--p); cursor:pointer; }
.chl-link{ font-size:14px; font-weight:600; color:var(--p); border-radius:4px; transition:color .2s; }
.chl-link:hover{ color:var(--p-dark); text-decoration:underline; }
.chl-link:focus-visible{ outline:2px solid #a5b4fc; outline-offset:2px; }

.chl-btn{
  width:100%; height:52px; border:0; border-radius:12px; cursor:pointer;
  display:flex; align-items:center; justify-content:center; gap:8px;
  font-size:15px; font-weight:700; color:#fff;
  background:linear-gradient(180deg,#5b47ff,#4f39f6);
  box-shadow:0 12px 26px -10px rgba(79,57,246,.75);
  transition:transform .15s, box-shadow .2s, background .2s;
}
.chl-btn:hover:not(:disabled){
  background:linear-gradient(180deg,#5240f2,#4330e0);
  transform:translateY(-1px); box-shadow:0 16px 30px -10px rgba(79,57,246,.8);
}
.chl-btn:active:not(:disabled){ transform:translateY(0); }
.chl-btn:focus-visible{ outline:none; box-shadow:0 0 0 4px rgba(79,57,246,.3); }
.chl-btn:disabled{ cursor:not-allowed; opacity:.75; }
.chl-btn--success{ background:#059669; box-shadow:0 12px 26px -10px rgba(5,150,105,.7); opacity:1 !important; }
.chl-arrow{ transition:transform .2s; }
.chl-btn:hover:not(:disabled) .chl-arrow{ transform:translateX(3px); }
.chl-spin{ animation:chl-spin .8s linear infinite; }

.chl-foot{
  margin-top:28px; padding-top:22px; border-top:1px solid #eef0f6;
  text-align:center; font-size:14.5px; color:#475569;
}
.chl-foot .chl-link{ margin-left:4px; }
.chl-mfoot{ margin-top:22px; font-size:12.5px; color:#94a3b8; text-align:center; }
@media (min-width:1024px){ .chl-mfoot{ display:none; } }

/* motion */
@keyframes chl-rise{ from{opacity:0; transform:translateY(14px)} to{opacity:1; transform:translateY(0)} }
@keyframes chl-shake{
  10%,90%{transform:translateX(-1px)} 20%,80%{transform:translateX(2px)}
  30%,50%,70%{transform:translateX(-4px)} 40%,60%{transform:translateX(4px)}
}
@keyframes chl-spin{ to{ transform:rotate(360deg) } }
.chl-rise{ animation:chl-rise .6s cubic-bezier(.2,.7,.2,1) both; }
.chl-shake{ animation:chl-shake .45s ease both; }
@media (prefers-reduced-motion:reduce){
  .chl-rise,.chl-shake,.chl-spin{ animation:none; }
  .chl-btn,.chl-input,.chl-arrow{ transition:none; }
}
`;

/* ------------------------------------------------------------------ */
/* Icons (inline SVG)                                                  */
/* ------------------------------------------------------------------ */
const Icon = ({ children, size = 20 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const CapIcon = (p) => (
  <Icon {...p}>
    <path d="M12 4 2 9l10 5 10-5-10-5Z" />
    <path d="M6 11.5V16c0 1.2 2.7 3 6 3s6-1.8 6-3v-4.5" />
    <path d="M22 9v6" />
  </Icon>
);
const MailIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3 7 9 6 9-6" />
  </Icon>
);
const LockIcon = (p) => (
  <Icon {...p}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
);
const EyeIcon = (p) => (
  <Icon {...p}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);
const EyeOffIcon = (p) => (
  <Icon {...p}>
    <path d="M3 3l18 18" />
    <path d="M10.6 6.1A10.7 10.7 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9" />
    <path d="M6.6 6.6A16.6 16.6 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </Icon>
);
const AlertIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5" />
    <path d="M12 16.5h.01" />
  </Icon>
);
const CheckIcon = (p) => (
  <Icon {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12.5 2.8 2.8L16 10" />
  </Icon>
);
const ArrowIcon = (p) => (
  <Icon {...p}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </Icon>
);
const UsersIcon = (p) => (
  <Icon {...p}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c0-3.5 3-6 6.5-6s6.5 2.5 6.5 6" />
    <path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" />
    <path d="M18 14.3c2.2.7 3.5 2.6 3.5 5.7" />
  </Icon>
);
const BriefcaseIcon = (p) => (
  <Icon {...p}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    <path d="M3 13h18" />
  </Icon>
);
const ChatIcon = (p) => (
  <Icon {...p}>
    <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
  </Icon>
);
const Spinner = () => (
  <svg className="chl-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const FEATURE_ICONS = { users: UsersIcon, briefcase: BriefcaseIcon, chat: ChatIcon };

const Brand = () => (
  <div className="chl-logo">
    <span className="chl-logo-mark">
      <CapIcon size={24} />
    </span>
    <span className="chl-logo-text">CollegeHub</span>
  </div>
);

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTimer = useRef(null);

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState({ id: 0, text: "" });
  const [infoMessage, setInfoMessage] = useState(location.state?.message || "");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Remember me: saved email prefill
  useEffect(() => {
    try {
      const saved = localStorage.getItem(REMEMBER_KEY);
      if (saved) {
        setFormData((prev) => ({ ...prev, email: saved }));
        setRememberMe(true);
      }
    } catch {
      /* localStorage unavailable */
    }
  }, []);

  // Unmount par pending redirect timer clear
  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const showError = (text) => setFormError((prev) => ({ id: prev.id + 1, text }));
  const clearError = () => setFormError((prev) => (prev.text ? { ...prev, text: "" } : prev));

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
    clearError();
  };

  const validate = () => {
    const errors = {};
    const email = formData.email.trim();
    if (!email) errors.email = "Email is required.";
    else if (!EMAIL_REGEX.test(email)) errors.email = "Enter a valid email address.";
    if (!formData.password) errors.password = "Password is required.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const getErrorMessage = (error) => {
    if (!axios.isAxiosError(error)) return "Something went wrong. Please try again.";

    if (error.response) {
      const { status, data } = error.response;
      if (status >= 500) return "Server error. Please try again after some time.";
      if (status === 400 || status === 401 || status === 403 || status === 404)
        return data?.message || "Invalid email or password.";
      return data?.message || `Login failed (${status}).`;
    }
    return "Network error. Check your internet connection and make sure the server is running.";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setInfoMessage("");

    if (!validate()) return;

    setIsLoading(true);
    try {
      const email = formData.email.trim().toLowerCase();
      const response = await axios.post(LOGIN_ENDPOINT, {
        email,
        password: formData.password,
      });

      const { success, message, token, user } = response.data;

      if (!success || !token) {
        showError(message || "Login failed. Please try again.");
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      try {
        if (rememberMe) localStorage.setItem(REMEMBER_KEY, email);
        else localStorage.removeItem(REMEMBER_KEY);
      } catch {
        /* ignore */
      }

      setIsSuccess(true);
      setInfoMessage(message || "Login successful");
      redirectTimer.current = setTimeout(() => navigate("/dashboard"), 900);
    } catch (error) {
      showError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const disabled = isLoading || isSuccess;
  const year = new Date().getFullYear();

  return (
    <div className="chl-page">
      <style>{css}</style>

      <div className="chl-split">
        {/* ============ Left: branding (desktop) ============ */}
        <aside className="chl-aside">
          <div className="chl-dots" />
          <span className="chl-circle chl-circle--a" />
          <span className="chl-circle chl-circle--b" />
          <span className="chl-circle chl-circle--c" />

          <div className="chl-rise" style={{ position: "relative" }}>
            <Brand />
          </div>

          <div className="chl-hero">
            <h2 className="chl-rise" style={{ animationDelay: "120ms" }}>
              Connect. Learn. Grow.
            </h2>
            <p className="chl-hero-text chl-rise" style={{ animationDelay: "210ms" }}>
              CollegeHub is a professional network for students and alumni, built
              around the way your college is organised.
            </p>

            <div className="chl-rise" style={{ animationDelay: "290ms" }}>
              <p className="chl-path-label">Find people by</p>
              <div className="chl-path">
                {PATH_LEVELS.map((level, i) => (
                  <span key={level} style={{ display: "contents" }}>
                    <span className="chl-chip">{level}</span>
                    {i < PATH_LEVELS.length - 1 && (
                      <span className="chl-path-arrow">
                        <ArrowIcon size={14} />
                      </span>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <ul className="chl-features">
              {FEATURES.map((f, i) => {
                const FeatureIcon = FEATURE_ICONS[f.icon];
                return (
                  <li
                    key={f.title}
                    className="chl-feature chl-rise"
                    style={{ animationDelay: `${380 + i * 100}ms` }}
                  >
                    <span className="chl-feature-icon">
                      <FeatureIcon />
                    </span>
                    <div>
                      <p className="chl-feature-title">{f.title}</p>
                      <p className="chl-feature-text">{f.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="chl-copy">&copy; {year} CollegeHub. All rights reserved.</p>
        </aside>

        {/* ============ Mobile / tablet header ============ */}
        <header className="chl-mhead">
          <span className="chl-circle chl-circle--a" style={{ width: 200, height: 200, right: -60, top: -70 }} />
          <div className="chl-mhead-inner">
            <Brand />
            <p className="chl-mhead-tag">Connect. Learn. Grow.</p>
          </div>
        </header>

        {/* ============ Right: login card ============ */}
        <main className="chl-main">
          <div className="chl-card chl-rise" style={{ animationDelay: "150ms" }}>
            <span className="chl-badge">
              <LockIcon size={24} />
            </span>
            <h1 className="chl-title">Welcome back</h1>
            <p className="chl-sub">Sign in to continue to your CollegeHub account.</p>

            {infoMessage && (
              <div role="status" className="chl-alert chl-alert--ok">
                <CheckIcon />
                <span>{infoMessage}</span>
              </div>
            )}

            {formError.text && (
              <div key={formError.id} role="alert" className="chl-alert chl-alert--err chl-shake">
                <AlertIcon />
                <span>{formError.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="chl-form">
              {/* Email */}
              <div>
                <label htmlFor="email" className="chl-label">
                  Email address
                </label>
                <div className="chl-field">
                  <span className="chl-field-icon">
                    <MailIcon />
                  </span>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={disabled}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? "email-error" : undefined}
                    className={`chl-input${fieldErrors.email ? " is-invalid" : ""}`}
                  />
                </div>
                {fieldErrors.email && (
                  <p id="email-error" className="chl-error">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="chl-label">
                  Password
                </label>
                <div className="chl-field">
                  <span className="chl-field-icon">
                    <LockIcon />
                  </span>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={disabled}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? "password-error" : undefined}
                    className={`chl-input chl-input--pw${fieldErrors.password ? " is-invalid" : ""}`}
                  />
                  <button
                    type="button"
                    className="chl-eye"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p id="password-error" className="chl-error">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Remember me + Forgot password */}
              <div className="chl-row">
                <label className="chl-check">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={disabled}
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="chl-link">
                  Forgot Password?
                </Link>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={disabled}
                className={`chl-btn${isSuccess ? " chl-btn--success" : ""}`}
              >
                {isSuccess ? (
                  <>
                    <CheckIcon />
                    Login successful
                  </>
                ) : isLoading ? (
                  <>
                    <Spinner />
                    Signing in…
                  </>
                ) : (
                  <>
                    Login
                    <span className="chl-arrow" style={{ display: "flex" }}>
                      <ArrowIcon size={18} />
                    </span>
                  </>
                )}
              </button>
            </form>

            <div className="chl-foot">
              Don&apos;t have an account?
              <Link to="/register" className="chl-link">
                Create Account
              </Link>
            </div>
          </div>

          <p className="chl-mfoot">&copy; {year} CollegeHub</p>
        </main>
      </div>
    </div>
  );
}