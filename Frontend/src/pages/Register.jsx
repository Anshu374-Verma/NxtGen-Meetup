import { useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */
const APP_NAME = "CollegeHub12";
const API_BASE = import.meta.env.VITE_API_URL || "";
const REGISTER_URL = `${API_BASE}/api/auth/register`;

// Backend enum ke hisaab se adjust karo
const ROLES = [
  { value: "student", label: "Student" },
  { value: "alumni", label: "Alumni" },
];

const INITIAL_FORM = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  role: "student",
  university: "",
  college: "",
  department: "",
  batchYear: "",
  rollNumber: "",
};

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;

function validate(form) {
  const errors = {};
  const maxYear = new Date().getFullYear() + 6;
  const year = Number(form.batchYear);

  if (!form.name.trim()) errors.name = "Full name is required.";
  if (!EMAIL_REGEX.test(form.email)) errors.email = "Enter a valid email address.";
  if (!MOBILE_REGEX.test(form.mobile)) errors.mobile = "Enter a valid 10-digit mobile number.";
  if (form.password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (!form.role) errors.role = "Select a role.";
  if (!form.university.trim()) errors.university = "University is required.";
  if (!form.college.trim()) errors.college = "College is required.";
  if (!form.department.trim()) errors.department = "Department is required.";
  if (!Number.isInteger(year) || year < 1950 || year > maxYear)
    errors.batchYear = `Batch year must be between 1950 and ${maxYear}.`;

  return errors;
}

/* ------------------------------------------------------------------ */
/* Field: module scope pe hai taaki component identity stable rahe    */
/* (render ke andar define karne par input remount hota hai)          */
/* ------------------------------------------------------------------ */
function Field({ label, name, type = "text", form, errors, onChange, ...inputProps }) {
  const errorId = `${name}-error`;
  return (
    <div className="rg-field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={form[name]}
        onChange={onChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? errorId : undefined}
        {...inputProps}
      />
      {errors[name] && (
        <span id={errorId} className="rg-error">
          {errors[name]}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(REGISTER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          mobile: form.mobile.trim(),
          password: form.password,
          role: form.role,
          university: form.university.trim(),
          college: form.college.trim(),
          department: form.department.trim(),
          batchYear: Number(form.batchYear),
          rollNumber: form.rollNumber.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || data.error || `Request failed (${res.status}).`);
      }

      // Agar backend token return karta hai:
      // if (data.token) localStorage.setItem("token", data.token);

      navigate("/login", {
        state: { message: "Account created successfully. Please sign in." },
      });
    } catch (err) {
      setApiError(
        err instanceof TypeError
          ? "Unable to reach the server. Check your network connection and try again."
          : err.message
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const shared = { form, errors, onChange: handleChange };

  return (
    <main className="rg-page">
      <style>{css}</style>

      <form className="rg-card" onSubmit={handleSubmit} noValidate>
        <header>
          <p className="rg-brand">{APP_NAME}</p>
          <h1>Create your account</h1>
          <p className="rg-sub">Register with your institutional details to get started.</p>
        </header>

        {apiError && (
          <div className="rg-alert" role="alert">
            {apiError}
          </div>
        )}

        <fieldset>
          <legend>Account</legend>
          <div className="rg-grid">
            <Field {...shared} label="Full Name" name="name" placeholder="Enter the Full Name" autoComplete="name" />
            <Field {...shared} label="Email" name="email" type="email" placeholder="rahul@example.com" autoComplete="email" />
            <Field {...shared} label="Mobile number" name="mobile" type="tel" placeholder="9876543210" maxLength={10} inputMode="numeric" autoComplete="tel" />
            <Field {...shared} label="Password" name="password" type="password" placeholder="Minimum 8 characters" autoComplete="new-password" />
          </div>
        </fieldset>

        <fieldset>
          <legend>Institution</legend>
          <div className="rg-grid">
            <div className="rg-field">
              <label htmlFor="role">Role</label>
              <select id="role" name="role" value={form.role} onChange={handleChange}>
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              {errors.role && <span className="rg-error">{errors.role}</span>}
            </div>
            <Field {...shared} label="University" name="university" placeholder="Enter the University name" />
            <Field {...shared} label="College" name="college" placeholder="Institute of Technology" />
            <Field {...shared} label="Department" name="department" placeholder="Computer Science" />
            <Field {...shared} label="Batch year" name="batchYear" type="number" placeholder="2024" inputMode="numeric" />
            <Field {...shared} label="Roll number" name="rollNumber" placeholder="21CS1042" />
          </div>
        </fieldset>

        <button type="submit" className="rg-btn" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </button>

        <p className="rg-foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Styles                                                              */
/* ------------------------------------------------------------------ */
const css = `
.rg-page{
  min-height:100vh;display:flex;align-items:flex-start;justify-content:center;
  padding:40px 16px;background:#eef1f6;color:#1b2433;
  font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
.rg-card{
  width:100%;max-width:720px;background:#fff;border:1px solid #d8deea;
  border-radius:10px;padding:32px;
}
.rg-brand{margin:0 0 8px;font-weight:700;font-size:1rem;color:#2f5fd0}
.rg-card h1{margin:0 0 4px;font-size:1.6rem;font-weight:700;letter-spacing:-0.01em}
.rg-sub{margin:0 0 24px;color:#5a6577;font-size:.95rem}
fieldset{border:0;padding:0;margin:0 0 24px}
legend{font-weight:600;font-size:1rem;padding:0 0 12px;border-bottom:1px solid #e6eaf2;width:100%;margin-bottom:16px}
.rg-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.rg-field{display:flex;flex-direction:column;gap:6px}
.rg-field label{font-size:.85rem;font-weight:600;color:#33405a}
.rg-field input,.rg-field select{
  height:42px;padding:0 12px;border:1px solid #c3cbdb;border-radius:6px;
  font-size:.95rem;background:#fff;color:inherit;font-family:inherit;
}
.rg-field input:focus,.rg-field select:focus{outline:2px solid #2f5fd0;outline-offset:1px;border-color:#2f5fd0}
.rg-field input[aria-invalid="true"]{border-color:#c0392b}
.rg-error{font-size:.8rem;color:#c0392b}
.rg-alert{background:#fdecea;border:1px solid #f0b8b1;color:#8a2a20;padding:10px 12px;border-radius:6px;margin-bottom:20px;font-size:.9rem}
.rg-btn{
  width:100%;height:46px;border:0;border-radius:6px;background:#2f5fd0;color:#fff;
  font-size:1rem;font-weight:600;cursor:pointer;font-family:inherit;
}
.rg-btn:hover:not(:disabled){background:#264fb0}
.rg-btn:focus-visible{outline:3px solid #9db6ee;outline-offset:2px}
.rg-btn:disabled{opacity:.65;cursor:not-allowed}
.rg-foot{text-align:center;margin:16px 0 0;font-size:.9rem;color:#5a6577}
.rg-foot a{color:#2f5fd0;font-weight:600}
@media (max-width:600px){
  .rg-card{padding:20px}
  .rg-grid{grid-template-columns:1fr}
}
`;