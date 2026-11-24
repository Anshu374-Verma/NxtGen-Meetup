
import React, { useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  GraduationCap,
  Mail,
  LockKeyhole,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

// ===============================
// API CONFIGURATION
// ===============================

const API_URL = (
  import.meta.env.VITE_API_URL || ""
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

async function request(endpoint, body) {
  const response = await fetch(
    `${API_URL}/api/auth/${endpoint}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  const data = await response.json().catch(() => null);

  if (!response.ok || !data || data.success === false) {
    throw new Error(
      data?.message || "Request failed. Please try again."
    );
  }

  return data;
}

// ===============================
// COMMON STYLES
// ===============================

const inputStyle = {
  width: "100%",
  minHeight: "50px",
  padding: "12px 16px",
  border: "1px solid #e2e8f0",
  borderRadius: "10px",
  backgroundColor: "#ffffff",
  color: "#0f172a",
  fontSize: "14px",
  boxSizing: "border-box",
};

const buttonStyle = {
  width: "100%",
  minHeight: "50px",
  padding: "14px 20px",
  borderRadius: "10px",
  backgroundColor: "#4f39f6",
  color: "#ffffff",
  border: "none",
  fontWeight: 600,
  fontSize: "14px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "10px",
};

const labelStyle = {
  display: "block",
  marginBottom: "8px",
  fontSize: "14px",
  fontWeight: 600,
  color: "#334155",
};

// ===============================
// COMMON RECOVERY LAYOUT
// ===============================

function RecoveryLayout({
  title,
  description,
  icon: Icon,
  children,
}) {
  return (
    <div
      className="min-h-screen font-sans"
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#f4f5fb",
        color: "#0f172a",
        colorScheme: "light",
      }}
    >
      {/* FULL WIDTH HEADER */}

      <header
        style={{
          width: "100%",
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e2e8f0",
          padding: "18px 24px",
          boxSizing: "border-box",
        }}
      >
        <nav className="flex flex-wrap items-center justify-between gap-4">

          <Link
            to="/"
            className="flex items-center gap-3"
            style={{
              textDecoration: "none",
              color: "#0f172a",
            }}
          >
            <span
              className="grid place-items-center"
              style={{
                width: "42px",
                height: "42px",
                borderRadius: "10px",
                backgroundColor: "#4f39f6",
                color: "#ffffff",
              }}
            >
              <GraduationCap size={25} />
            </span>

            <span className="text-xl font-bold">
              CollegeHub
            </span>
          </Link>

          <Link
            to="/login"
            className="flex items-center gap-2 text-sm font-semibold"
            style={{ color: "#4f39f6" }}
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </nav>
      </header>

      {/* MAIN CONTENT */}

      <main
        style={{
          minHeight: "calc(100vh - 80px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "40px 20px",
          boxSizing: "border-box",
        }}
      >
        <section
          className="shadow-xl"
          style={{
            width: "100%",
            maxWidth: "460px",
            backgroundColor: "#ffffff",
            border: "1px solid #e2e8f0",
            borderTop: "4px solid #4f39f6",
            borderRadius: "20px",
            padding: "32px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              backgroundColor: "#eef0ff",
              color: "#4f39f6",
              display: "grid",
              placeItems: "center",
              marginBottom: "22px",
            }}
          >
            <Icon size={27} />
          </div>

          <h1
            style={{
              fontSize: "28px",
              fontWeight: 750,
              color: "#0f172a",
              lineHeight: 1.3,
            }}
          >
            {title}
          </h1>

          <p
            style={{
              marginTop: "10px",
              marginBottom: "26px",
              color: "#64748b",
              fontSize: "14px",
              lineHeight: 1.7,
            }}
          >
            {description}
          </p>

          {children}

          <div
            style={{
              borderTop: "1px solid #e2e8f0",
              marginTop: "26px",
              paddingTop: "20px",
              textAlign: "center",
            }}
          >
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
              style={{ color: "#4f39f6" }}
            >
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </section>

        <p
          style={{
            marginTop: "24px",
            color: "#64748b",
            fontSize: "12px",
            textAlign: "center",
          }}
        >
          © {new Date().getFullYear()} CollegeHub.
          All rights reserved.
        </p>
      </main>
    </div>
  );
}

// ===============================
// ALERT MESSAGE
// ===============================

function Notice({ error, success }) {
  if (!error && !success) return null;

  const Icon = error ? AlertCircle : CheckCircle2;

  return (
    <div
      role={error ? "alert" : "status"}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        padding: "12px 14px",
        marginBottom: "20px",
        borderRadius: "10px",
        backgroundColor: error ? "#fef2f2" : "#ecfdf5",
        color: error ? "#b91c1c" : "#047857",
        border: `1px solid ${
          error ? "#fecaca" : "#a7f3d0"
        }`,
        fontSize: "14px",
        lineHeight: 1.6,
      }}
    >
      <Icon size={19} className="shrink-0" />
      <span>{error || success}</span>
    </div>
  );
}

// ===============================
// FORGOT PASSWORD
// ===============================

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your registered email.");
      return;
    }

    setLoading(true);

    try {
      const result = await request(
        "forgot-password",
        {
          email: email.trim().toLowerCase(),
        }
      );

      setSuccess(
        result.message ||
          "If an account exists for this email, a password reset link will be sent."
      );
    } catch (err) {
      setError(
        err.message || "Unable to send reset link."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <RecoveryLayout
      title="Forgot password?"
      description="Enter your registered email address to receive a secure password reset link."
      icon={Mail}
    >
      <Notice error={error} success={success} />

      <form
        onSubmit={handleSubmit}
        className="grid"
        style={{ gap: "20px" }}
      >
        <label>
          <span style={labelStyle}>
            Email address
          </span>

          <input
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="Enter registered email"
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={inputStyle}
            className="outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </label>

        {/* SEND RESET LINK BUTTON */}

        <button
          type="submit"
          disabled={loading}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.7 : 1,
          }}
          className="transition hover:brightness-95"
        >
          {loading ? (
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
          ) : (
            <Mail size={18} />
          )}

          {loading
            ? "Sending..."
            : "Send Reset Link"}
        </button>
      </form>

      {success && (
        <p
          style={{
            color: "#64748b",
            fontSize: "13px",
            lineHeight: 1.7,
            marginTop: "18px",
          }}
        >
          Check your email inbox and spam folder.
          The reset link expires after 15 minutes.
        </p>
      )}
    </RecoveryLayout>
  );
}

// ===============================
// RESET PASSWORD
// ===============================

export function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();

  // Matches the backend-generated reset URL:
  // /reset-password#token=...

  const token =
    new URLSearchParams(
      location.hash.slice(1)
    ).get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading || success) return;

    setError("");

    if (!token) {
      setError("Invalid password reset link.");
      return;
    }

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    if (
      new TextEncoder().encode(password).length > 72
    ) {
      setError("Password must not exceed 72 UTF-8 bytes.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await request("reset-password", {
        token,
        password,
      });

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setSuccess(true);

    } catch (err) {
      setError(
        err.message || "Unable to reset password."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <RecoveryLayout
      title="Reset password"
      description="Create a strong new password for your CollegeHub account."
      icon={LockKeyhole}
    >
      <Notice
        error={
          error ||
          (!token
            ? "Invalid reset link. Please request a new one."
            : "")
        }
        success={
          success
            ? "Password updated successfully."
            : ""
        }
      />

      {!token ? (

        <Link
          to="/forgot-password"
          style={buttonStyle}
        >
          Request New Reset Link
        </Link>

      ) : success ? (

        <div className="grid gap-4">

          <p className="text-sm leading-6 text-slate-600">
            You can now log in using your new password.
          </p>

          <button
            type="button"
            style={buttonStyle}
            onClick={() =>
              navigate("/login", {
                replace: true,
                state: {
                  message:
                    "Password updated. Please log in with your new password.",
                },
              })
            }
          >
            Continue to Login
            <ArrowRight size={18} />
          </button>

        </div>

      ) : (

        <form
          onSubmit={handleSubmit}
          className="grid"
          style={{ gap: "20px" }}
        >
          {/* NEW PASSWORD */}

          <label>
            <span style={labelStyle}>
              New password
            </span>

            <input
              type={
                showPassword ? "text" : "password"
              }
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              disabled={loading}
              placeholder="Enter new password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              style={inputStyle}
              className="outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </label>

          {/* CONFIRM PASSWORD */}

          <label>
            <span style={labelStyle}>
              Confirm password
            </span>

            <input
              type={
                showPassword ? "text" : "password"
              }
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              disabled={loading}
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              style={inputStyle}
              className="outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </label>

          {/* SHOW / HIDE PASSWORD */}

          <button
            type="button"
            onClick={() =>
              setShowPassword((previous) => !previous)
            }
            className="flex items-center gap-2 text-sm font-medium"
            style={{
              color: "#4f39f6",
              cursor: "pointer",
              background: "transparent",
              border: "none",
            }}
          >
            {showPassword ? (
              <EyeOff size={17} />
            ) : (
              <Eye size={17} />
            )}

            {showPassword
              ? "Hide passwords"
              : "Show passwords"}
          </button>

          {/* UPDATE PASSWORD BUTTON */}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...buttonStyle,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <LockKeyhole size={18} />
            )}

            {loading
              ? "Updating..."
              : "Reset Password"}
          </button>

          <Link
            to="/forgot-password"
            className="text-center text-sm hover:underline"
            style={{ color: "#4f39f6" }}
          >
            Request another reset link
          </Link>
        </form>
      )}
    </RecoveryLayout>
  );
}
