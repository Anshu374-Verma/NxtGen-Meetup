import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bell,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  LogOut,
  Megaphone,
  Save,
  Settings as SettingsIcon,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { utilityApi } from "../utils/utilityApi";
const emptyUser = {
  name: "",
  email: "",
  mobile: "",
  headline: "",
  location: "",
};
const defaultPrefs = {
  jobs: true,
  events: true,
  announcements: true,
};
const emptyPasswords = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};
// Scoped CSS keeps the layout consistent even if UtilityLayout styles
// or Tailwind classes are missing from the project.
const styles = `
.stp-root {
  --bg:#f5f7fb; --surface:#fff; --text:#132b4e; --muted:#65758d;
  --line:#e2e9f2; --soft:#f8fafd; --input:#fff; --blue:#2563eb;
  min-height:100vh; min-height:100dvh; width:100%; background:var(--bg); color:var(--text);
  font:14px/1.5 Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
}
.stp-root * { box-sizing:border-box; }
.stp-root button,.stp-root input,.stp-root select { font:inherit; }
.stp-root button { cursor:pointer; }
.stp-root button:disabled { cursor:not-allowed; opacity:.55; }
.stp-root button:focus-visible,.stp-root input:focus-visible,.stp-root select:focus-visible {
  outline:3px solid #93c5fd; outline-offset:2px;
}
.stp-header { background:var(--surface); border-bottom:1px solid var(--line); }
.stp-header-inner { max-width:1440px; margin:auto; padding:17px 36px; display:flex; align-items:center; justify-content:space-between; gap:16px; }
.stp-brand { display:flex; align-items:center; gap:12px; min-width:0; }
.stp-logo { width:44px; height:44px; border-radius:12px; background:#2563eb; color:#fff; display:grid; place-items:center; flex-shrink:0; }
.stp-brand h2 { margin:0; font-size:18px; font-weight:800; letter-spacing:-.4px; }
.stp-brand p { margin:2px 0 0; color:var(--muted); font-size:12px; }
.stp-ghost { display:inline-flex; align-items:center; justify-content:center; gap:8px; border:1px solid var(--line); border-radius:10px; background:var(--surface); color:var(--text); padding:10px 15px; font-weight:650; text-decoration:none; white-space:nowrap; }
.stp-ghost:hover { background:var(--soft); }
.stp-main { max-width:1440px; margin:0 auto; padding:36px 36px 80px; }
.stp-pagehead { display:flex; justify-content:space-between; align-items:center; gap:20px; margin-bottom:24px; }
.stp-kicker { display:flex; align-items:center; gap:7px; color:var(--blue); text-transform:uppercase; font-size:11px; font-weight:800; letter-spacing:1px; margin:0 0 9px; }
.stp-pagehead h1 { margin:0; font-size:clamp(25px,2.7vw,34px); line-height:1.2; letter-spacing:-.8px; font-weight:800; }
.stp-pagehead p { margin:9px 0 0; color:var(--muted); font-size:14px; }
.stp-profile { display:flex; align-items:center; gap:15px; background:var(--surface); border:1px solid var(--line); border-radius:14px; padding:19px 22px; margin-bottom:22px; }
.stp-avatar { display:grid; place-items:center; width:52px; height:52px; flex-shrink:0; border-radius:13px; background:#eaf1ff; color:#1d4ed8; font-size:18px; font-weight:800; }
.stp-profile h3 { margin:0; font-size:16px; font-weight:750; overflow-wrap:anywhere; }
.stp-profile p { margin:3px 0 0; color:var(--muted); font-size:13px; overflow-wrap:anywhere; }
.stp-layout { display:grid; grid-template-columns:minmax(0,1.35fr) minmax(320px,.85fr); align-items:start; gap:22px; }
.stp-column { display:grid; gap:22px; min-width:0; }
.stp-card { background:var(--surface); border:1px solid var(--line); border-radius:14px; overflow:hidden; min-width:0; box-shadow:0 3px 12px #1b355508; }
.stp-cardhead { display:flex; align-items:center; gap:12px; padding:20px 24px; border-bottom:1px solid var(--line); }
.stp-cardicon { width:37px; height:37px; border-radius:10px; background:#eff6ff; color:#2563eb; display:grid; place-items:center; flex-shrink:0; }
.stp-cardhead h2 { margin:0; font-size:16px; font-weight:750; }
.stp-cardhead p { margin:3px 0 0; font-size:12px; color:var(--muted); }
.stp-cardbody { padding:24px; }
.stp-fields { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:19px; }
.stp-field { display:block; min-width:0; }
.stp-field.stp-wide { grid-column:1 / -1; }
.stp-fieldlabel { display:block; margin-bottom:8px; color:var(--text); font-size:12px; font-weight:700; }
.stp-input { display:block; width:100%; min-width:0; height:45px; border:1px solid var(--line); border-radius:9px; background:var(--input); color:var(--text); padding:0 13px; outline:none; transition:border-color .15s,box-shadow .15s; }
.stp-input:focus { border-color:#60a5fa; box-shadow:0 0 0 3px #2563eb16; }
.stp-input[readonly] { background:var(--soft); color:var(--muted); cursor:default; }
.stp-helptext { margin:7px 0 0; color:var(--muted); font-size:11px; }
.stp-actions { display:flex; justify-content:flex-end; margin-top:22px; padding-top:20px; border-top:1px solid var(--line); }
.stp-primary { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:43px; padding:10px 18px; border:1px solid #2563eb; border-radius:9px; background:#2563eb; color:#fff; font-size:13px; font-weight:750; }
.stp-primary:hover { background:#1d4ed8; }
.stp-prefrow { display:flex; align-items:center; justify-content:space-between; gap:15px; padding:14px 0; cursor:pointer; border-bottom:1px solid var(--line); }
.stp-prefrow:first-child { padding-top:0; }
.stp-prefrow:last-child { border-bottom:0; padding-bottom:0; }
.stp-prefinfo { display:flex; align-items:center; gap:12px; min-width:0; }
.stp-preficon { width:35px; height:35px; display:grid; place-items:center; flex-shrink:0; border-radius:9px; background:var(--soft); color:#2563eb; }
.stp-prefinfo strong { display:block; font-size:13px; font-weight:700; }
.stp-prefinfo small { display:block; margin-top:3px; color:var(--muted); font-size:11px; line-height:1.45; }
.stp-switch { position:relative; display:inline-flex; flex-shrink:0; }
.stp-switch input { position:absolute; width:1px; height:1px; opacity:0; }
.stp-track { display:block; position:relative; width:43px; height:25px; border-radius:30px; background:#cbd5e1; transition:background .2s; }
.stp-track:after { content:""; position:absolute; top:3px; left:3px; width:19px; height:19px; border-radius:50%; background:#fff; box-shadow:0 1px 3px #0002; transition:transform .2s; }
.stp-switch input:checked + .stp-track { background:#2563eb; }
.stp-switch input:checked + .stp-track:after { transform:translateX(18px); }
.stp-switch input:focus-visible + .stp-track { outline:3px solid #93c5fd; outline-offset:3px; }




.stp-note { margin:15px 0 0; color:var(--muted); font-size:11px; line-height:1.6; }
.stp-passwords { display:grid; gap:18px; }
.stp-password-toggle { display:inline-flex; align-items:center; gap:8px; border:0; background:transparent; color:#2563eb; font-weight:650; font-size:12px; padding:0; margin-top:2px; }
.stp-password-toggle:hover { color:#1d4ed8; }
.stp-full { width:100%; }
.stp-session { display:flex; align-items:center; justify-content:space-between; gap:15px; }
.stp-session p { margin:0; font-size:12px; line-height:1.6; color:var(--muted); }
.stp-logout { display:inline-flex; align-items:center; justify-content:center; gap:7px; border:1px solid #fecaca; border-radius:9px; background:#fff5f5; color:#b91c1c; padding:10px 14px; font-weight:750; white-space:nowrap; }
.stp-logout:hover { background:#fee2e2; }
.stp-alert { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:20px; padding:12px 15px; border:1px solid; border-radius:10px; font-size:13px; }
.stp-alert.stp-success { background:#f0fdf4; color:#166534; border-color:#bbf7d0; }
.stp-alert.stp-error { background:#fff1f2; color:#9f1239; border-color:#fecdd3; }
.stp-alertmsg { display:flex; align-items:center; gap:9px; }
.stp-alert button { background:transparent; border:0; color:inherit; display:grid; place-items:center; padding:3px; }
.stp-loading,.stp-loaderror { min-height:280px; border:1px solid var(--line); border-radius:14px; background:var(--surface); display:flex; align-items:center; justify-content:center; gap:10px; color:var(--muted); }
.stp-loaderror { flex-direction:column; gap:12px; padding:30px; text-align:center; }
.stp-loaderror h2 { margin:0; font-size:18px; color:var(--text); }
.stp-loaderror p { margin:0; }
.stp-spin { animation:stp-spin 1s linear infinite; }
@keyframes stp-spin { to { transform:rotate(360deg); } }
@media(max-width:1000px) { .stp-layout { grid-template-columns:1fr; } }
@media(max-width:640px) {
  .stp-header-inner { padding:13px 16px; }
  .stp-brand h2 { font-size:16px; }
  .stp-brand p { display:none; }
  .stp-main { padding:24px 15px 55px; }
  .stp-pagehead { align-items:flex-start; flex-direction:column; }
  .stp-pagehead .stp-ghost { width:100%; }
  .stp-profile { padding:16px; }
  .stp-cardhead { padding:17px; }
  .stp-cardbody { padding:17px; }
  .stp-fields { grid-template-columns:1fr; gap:16px; }
  .stp-field.stp-wide { grid-column:auto; }
  .stp-actions .stp-primary { width:100%; }

  .stp-session { align-items:flex-start; flex-direction:column; }
  .stp-logout { width:100%; }
}
`;
function Field({ label, hint, className = "", ...props }) {
  return (
    <label className={`stp-field ${className}`}>
      <span className="stp-fieldlabel">{label}</span>
      <input className="stp-input" {...props} />
      {hint && <span className="stp-helptext">{hint}</span>}
    </label>
  );
}
function Section({ icon: Icon, title, subtitle, children }) {
  return (
    <section className="stp-card">
      <div className="stp-cardhead">
        <div className="stp-cardicon"><Icon size={19} /></div>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="stp-cardbody">{children}</div>
    </section>
  );
}
function Preference({ icon: Icon, title, description, checked, onChange, disabled }) {
  return (
    <label className="stp-prefrow">
      <span className="stp-prefinfo">
        <span className="stp-preficon"><Icon size={18} /></span>
        <span>
          <strong>{title}</strong>
          <small>{description}</small>
        </span>
      </span>
      <span className="stp-switch">
        <input type="checkbox" checked={checked} onChange={onChange} disabled={disabled} />
        <span className="stp-track" aria-hidden="true" />
      </span>
    </label>
  );
}
export default function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ ...emptyUser });
  const [prefs, setPrefs] = useState({ ...defaultPrefs });
  const [passwords, setPasswords] = useState({ ...emptyPasswords });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const data = await utilityApi("/settings");
        if (!active) return;
        setUser({ ...emptyUser, ...(data.user || {}) });
        const loaded = { ...defaultPrefs, ...(data.preferences || {}) };
        setPrefs({ jobs: loaded.jobs, events: loaded.events, announcements: loaded.announcements });
      } catch (err) {
        if (active) setLoadError(err.message || "Unable to load settings.");
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, [retry]);
  async function saveProfile(event) {
    event.preventDefault();
    if (busy) return;
    setBusy("profile");
    setError("");
    setSuccess("");
    try {
      const result = await utilityApi("/settings/profile", {
        method: "PUT",
        body: {
          name: user.name.trim(),
          mobile: user.mobile.trim(),
          headline: user.headline.trim(),
          location: user.location.trim(),
        },
      });
      setUser((previous) => ({ ...previous, ...(result.user || {}) }));
      setSuccess("Account details updated successfully.");
    } catch (err) {
      setError(err.message || "Unable to update account details.");
    } finally {
      setBusy("");
    }
  }
  async function savePreferences(event) {
    event.preventDefault();
    if (busy) return;
    setBusy("preferences");
    setError("");
    setSuccess("");
    try {
      const result = await utilityApi("/settings/preferences", {
        method: "PUT",
        body: {
          theme: "light",
          jobs: Boolean(prefs.jobs),
          events: Boolean(prefs.events),
          announcements: Boolean(prefs.announcements),
        },
      });
      const saved = { ...defaultPrefs, ...(result.preferences || {}) };
      setPrefs({ jobs: saved.jobs, events: saved.events, announcements: saved.announcements });
      setSuccess("Preferences saved successfully.");
    } catch (err) {
      setError(err.message || "Unable to save preferences.");
    } finally {
      setBusy("");
    }
  }
  async function changePassword(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setSuccess("");
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (passwords.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setBusy("password");
    try {
      await utilityApi("/settings/password", {
        method: "PUT",
        body: {
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        },
      });
      setPasswords({ ...emptyPasswords });
      setShowPassword(false);
      setSuccess("Password changed successfully.");
    } catch (err) {
      setError(err.message || "Unable to change password.");
    } finally {
      setBusy("");
    }
  }
  function logout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }
  const initials = user.name.trim().split(/\s+/).filter(Boolean)
    .slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "NG";
  return (
    <div className="stp-root">
      <style>{styles}</style>
      <header className="stp-header">
        <div className="stp-header-inner">
          <div className="stp-brand">
            <div className="stp-logo"><GraduationCap size={24} /></div>
            <div>
              <h2>NextGen Meetup</h2>
              <p>Student &amp; Alumni Network</p>
            </div>
          </div>
          <button type="button" className="stp-ghost" onClick={() => navigate("/dashboard")}>
            <ArrowLeft size={17} /> Dashboard
          </button>
        </div>
      </header>
      <main className="stp-main">
        <div className="stp-pagehead">
          <div>
            <div className="stp-kicker"><SettingsIcon size={15} /> Campus Tools</div>
            <h1>Account Settings</h1>
            <p>Manage your profile, notifications and account security.</p>
          </div>
          <button type="button" className="stp-ghost" onClick={() => navigate("/help-support")}>
            <CircleHelp size={17} /> Help &amp; Support
          </button>
        </div>
        {error && (
          <div className="stp-alert stp-error" role="alert">
            <span className="stp-alertmsg"><X size={17} /> {error}</span>
            <button type="button" aria-label="Dismiss error" onClick={() => setError("")}><X size={17} /></button>
          </div>
        )}
        {success && (
          <div className="stp-alert stp-success" role="status">
            <span className="stp-alertmsg"><CheckCircle2 size={17} /> {success}</span>
            <button type="button" aria-label="Dismiss success" onClick={() => setSuccess("")}><X size={17} /></button>
          </div>
        )}
        {loading ? (
          <div className="stp-loading"><LoaderCircle className="stp-spin" size={22} /> Loading settings...</div>
        ) : loadError ? (
          <div className="stp-loaderror" role="alert">
            <LockKeyhole size={30} color="#e11d48" />
            <h2>Unable to load settings</h2>
            <p>{loadError}</p>
            <button type="button" className="stp-primary" onClick={() => setRetry((n) => n + 1)}>Try Again</button>
          </div>
        ) : (
          <>
            <div className="stp-profile">
              <div className="stp-avatar">{initials}</div>
              <div>
                <h3>{user.name || "Your account"}</h3>
                <p>{user.email || "Manage your account information"}</p>
              </div>
            </div>
            <div className="stp-layout">
              <div className="stp-column">
                <Section icon={UserRound} title="Personal Information" subtitle="Update the details shown on your profile.">
                  <form onSubmit={saveProfile}>
                    <div className="stp-fields">
                      <Field label="Full name" required maxLength={80} value={user.name}
                        onChange={(e) => setUser((p) => ({ ...p, name: e.target.value }))} />
                      <Field label="Email address" type="email" readOnly value={user.email}
                        hint="Your registered email cannot be changed here." />
                      <Field label="Mobile number" required maxLength={20} value={user.mobile}
                        onChange={(e) => setUser((p) => ({ ...p, mobile: e.target.value }))} />
                      <Field label="Location" maxLength={120} value={user.location}
                        onChange={(e) => setUser((p) => ({ ...p, location: e.target.value }))} />
                      <Field label="Professional headline" className="stp-wide" maxLength={160} value={user.headline}
                        onChange={(e) => setUser((p) => ({ ...p, headline: e.target.value }))}
                        placeholder="e.g. Computer Science Student | React Developer" />
                    </div>
                    <div className="stp-actions">
                      <button type="submit" className="stp-primary" disabled={Boolean(busy)}>
                        {busy === "profile" ? <LoaderCircle className="stp-spin" size={16} /> : <Save size={16} />}
                        {busy === "profile" ? "Saving..." : "Save Changes"}
                      </button>
                    </div>
                  </form>
                </Section>
                <Section icon={Bell} title="Notification Preferences" subtitle="Choose the updates you want to see.">
                  <form onSubmit={savePreferences}>
                    <Preference icon={BriefcaseBusiness} title="Jobs & internships"
                      description="Career and internship updates" checked={Boolean(prefs.jobs)} disabled={Boolean(busy)}
                      onChange={() => setPrefs((p) => ({ ...p, jobs: !p.jobs }))} />
                    <Preference icon={CalendarDays} title="Events & meetups"
                      description="Campus activities and events" checked={Boolean(prefs.events)} disabled={Boolean(busy)}
                      onChange={() => setPrefs((p) => ({ ...p, events: !p.events }))} />
                    <Preference icon={Megaphone} title="Campus announcements"
                      description="Important campus news" checked={Boolean(prefs.announcements)} disabled={Boolean(busy)}
                      onChange={() => setPrefs((p) => ({ ...p, announcements: !p.announcements }))} />
                    <p className="stp-note">Notification preferences are saved to your account. Email or push delivery needs a separate notification service.</p>
                    <div className="stp-actions">
                      <button type="submit" className="stp-primary" disabled={Boolean(busy)}>
                        {busy === "preferences" ? <LoaderCircle className="stp-spin" size={16} /> : <Save size={16} />}
                        {busy === "preferences" ? "Saving..." : "Save Preferences"}
                      </button>
                    </div>
                  </form>
                </Section>
              </div>
              <div className="stp-column">
                <Section icon={KeyRound} title="Change Password" subtitle="Keep your account secure with a strong password.">
                  <form onSubmit={changePassword} className="stp-passwords">
                    <Field label="Current password" required type={showPassword ? "text" : "password"}
                      autoComplete="current-password" value={passwords.currentPassword}
                      onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))} />
                    <Field label="New password" required minLength={8} type={showPassword ? "text" : "password"}
                      autoComplete="new-password" value={passwords.newPassword}
                      hint="Use at least 8 characters."
                      onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))} />
                    <Field label="Confirm new password" required minLength={8} type={showPassword ? "text" : "password"}
                      autoComplete="new-password" value={passwords.confirmPassword}
                      onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))} />
                    <button type="button" className="stp-password-toggle" onClick={() => setShowPassword((p) => !p)}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      {showPassword ? "Hide passwords" : "Show passwords"}
                    </button>
                    <button type="submit" className="stp-primary stp-full" disabled={Boolean(busy)}>
                      {busy === "password" ? <LoaderCircle className="stp-spin" size={16} /> : <ShieldCheck size={16} />}
                      {busy === "password" ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </Section>
                <Section icon={ShieldCheck} title="Account Session" subtitle="Manage your current login session.">
                  <div className="stp-session">
                    <p>Sign out securely when you are done using this device.</p>
                    <button type="button" className="stp-logout" onClick={logout}>
                      <LogOut size={16} /> Log Out
                    </button>
                  </div>
                </Section>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
