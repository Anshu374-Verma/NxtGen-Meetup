
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  LoaderCircle,
  MapPin,
  Plus,
  Send,
  Trash2,
  Users,
  X,
  RotateCcw,
} from "lucide-react";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const inputClass =
  "block h-12 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const initialForm = {
  title: "",
  company: "",
  type: "Job",
  location: "",
  mode: "On-site",
  salary: "",
  description: "",
  skills: "",
  applyUrl: "",
  deadline: "",
};

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || `Request failed (${response.status})`
    );
  }

  return data;
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function FormField({ label, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </span>
      {children}
    </label>
  );
}

function Modal({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[92dvh] w-full overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7 ${
          wide ? "max-w-2xl" : "max-w-lg"
        }`}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-sm text-slate-500">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

function JobCard({
  job,
  isStudent,
  isMine,
  busy,
  onApply,
  onApplications,
  onClose,
}) {
  const expired =
    job.deadline &&
    new Date(job.deadline).getTime() < Date.now();

  const closed = job.status === "closed" || expired;

  return (
    <article className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-200 hover:shadow-md sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl bg-blue-50 p-3 text-blue-600">
          <Building2 size={24} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-lg font-bold text-[#102b53]">
            {job.title}
          </h3>

          <p className="mt-1 text-sm font-medium text-slate-500">
            {job.company}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
          {job.type}
        </span>

        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
          {job.mode}
        </span>

        {closed && (
          <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">
            {expired ? "Expired" : "Closed"}
          </span>
        )}
      </div>

      <div className="mt-5 space-y-3 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <MapPin size={16} className="shrink-0 text-slate-400" />
          <span>{job.location}</span>
        </div>

        {job.salary && (
          <p className="font-semibold text-slate-800">
            {job.salary}
          </p>
        )}

        {job.deadline && (
          <div className="flex items-center gap-2">
            <CalendarDays
              size={16}
              className="shrink-0 text-slate-400"
            />
            <span>
              Deadline: {formatDate(job.deadline)}
            </span>
          </div>
        )}
      </div>

      <p className="mt-5 line-clamp-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">
        {job.description}
      </p>

      {Array.isArray(job.skills) && job.skills.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          {job.skills.slice(0, 6).map((skill, index) => (
            <span
              key={`${skill}-${index}`}
              className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs text-slate-600"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto pt-6">
        {isMine ? (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onApplications(job)}
              className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Users size={17} />
              Applications
            </button>

            {job.status === "active" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => onClose(job._id)}
                title="Close opportunity"
                aria-label="Close opportunity"
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ) : job.applicationStatus ? (
          <div className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 text-sm font-semibold capitalize text-emerald-700">
            <CheckCircle2 size={17} />
            {job.applicationStatus}
          </div>
        ) : isStudent ? (
          <button
            type="button"
            disabled={closed}
            onClick={() => onApply(job)}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Send size={17} />
            {closed ? "Applications Closed" : "Apply Now"}
          </button>
        ) : (
          <div className="rounded-xl bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
            Applications are available for students.
          </div>
        )}
      </div>
    </article>
  );
}

export default function Jobs() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [jobs, setJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [mode, setMode] = useState("");
  const [tab, setTab] = useState("explore");

  const [loading, setLoading] = useState(true);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showPostForm, setShowPostForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const [selectedJob, setSelectedJob] = useState(null);
  const [resumeUrl, setResumeUrl] = useState("");
  const [coverLetter, setCoverLetter] = useState("");

  const [applicationsJob, setApplicationsJob] =
    useState(null);
  const [applications, setApplications] = useState([]);

  const role = String(user.role || "").toLowerCase();
  const isAlumni = role === "alumni";
  const isStudent = role === "student";

  async function loadJobs(filters = { search, type, mode }) {
    const params = new URLSearchParams();

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.type) params.set("type", filters.type);
    if (filters.mode) params.set("mode", filters.mode);

    const query = params.toString();

    const data = await apiRequest(
      `/api/jobs${query ? `?${query}` : ""}`
    );

    setJobs(data.jobs || []);
  }

  async function loadMyJobs() {
    const data = await apiRequest("/api/jobs/mine");
    setMyJobs(data.jobs || []);
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const [profile, jobsData] = await Promise.all([
          apiRequest("/api/auth/me"),
          apiRequest("/api/jobs"),
        ]);

        if (!active) return;

        setUser(
          profile.user ||
            profile.data?.user ||
            profile.data ||
            {}
        );

        setJobs(jobsData.jobs || []);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading || tab !== "explore") return;

    let active = true;

    const timer = setTimeout(async () => {
      setResultsLoading(true);

      try {
        const params = new URLSearchParams();

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (type) params.set("type", type);
        if (mode) params.set("mode", mode);

        const query = params.toString();

        const data = await apiRequest(
          `/api/jobs${query ? `?${query}` : ""}`
        );

        if (active) {
          setJobs(data.jobs || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setResultsLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, type, mode, tab, loading]);

  useEffect(() => {
    if (tab !== "mine" || !isAlumni) return;

    loadMyJobs().catch((err) => setError(err.message));
  }, [tab, isAlumni]);

  function updateForm(key, value) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function clearFilters() {
    setSearch("");
    setType("");
    setMode("");
  }

  async function submitJob(event) {
    event.preventDefault();

    if (busy) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest("/api/jobs", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          skills: form.skills
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean),
          deadline: form.deadline || null,
        }),
      });

      setSuccess("Opportunity posted successfully.");
      setForm(initialForm);
      setShowPostForm(false);
      setTab("explore");

      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function applyForJob(event) {
    event.preventDefault();

    if (!selectedJob || busy) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `/api/jobs/${selectedJob._id}/apply`,
        {
          method: "POST",
          body: JSON.stringify({
            resumeUrl: resumeUrl.trim(),
            coverLetter: coverLetter.trim(),
          }),
        }
      );

      setSuccess("Application submitted successfully.");
      setSelectedJob(null);
      setResumeUrl("");
      setCoverLetter("");

      await loadJobs();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function closeJob(jobId) {
    const confirmed = window.confirm(
      "Do you want to close this opportunity?"
    );

    if (!confirmed || busy) return;

    setBusy(true);
    setError("");

    try {
      await apiRequest(`/api/jobs/${jobId}/close`, {
        method: "PATCH",
      });

      setSuccess("Opportunity closed successfully.");

      await Promise.all([loadJobs(), loadMyJobs()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function viewApplications(job) {
    setError("");

    try {
      const data = await apiRequest(
        `/api/jobs/${job._id}/applications`
      );

      setApplications(data.applications || []);
      setApplicationsJob(job);
    } catch (err) {
      setError(err.message);
    }
  }

  async function updateApplicationStatus(
    applicationId,
    status
  ) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      await apiRequest(
        `/api/jobs/applications/${applicationId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      if (applicationsJob) {
        const data = await apiRequest(
          `/api/jobs/${applicationsJob._id}/applications`
        );

        setApplications(data.applications || []);
      }

      setSuccess("Application status updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const displayedJobs =
    tab === "mine" && isAlumni ? myJobs : jobs;

  return (
    <div className="min-h-screen w-full bg-[#f5f7fb] text-slate-900">
      {/* HEADER */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="flex h-[78px] w-full items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
              <BriefcaseBusiness size={23} />
            </div>

            <div className="min-w-0">
              <h1 className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
                NextGen{" "}
                <span className="text-blue-600">Meetup</span>
              </h1>

              <p className="text-xs text-slate-500">
                Jobs & Internships
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">
              Dashboard
            </span>
            <span className="sm:hidden">Back</span>
          </button>
        </div>
      </header>

      {/* FULL WIDTH MAIN */}
      <main className="w-full min-w-0 px-4 pb-16 pt-8 sm:px-8 lg:px-10">
        {/* PAGE HEADING */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#0b2347] sm:text-3xl">
              Jobs & Internships
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Explore career opportunities.
            </p>
          </div>

          {isAlumni && (
            <button
              type="button"
              onClick={() => setShowPostForm(true)}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={18} />
              Post Opportunity
            </button>
          )}
        </div>

        {/* ALERTS */}
        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            <CheckCircle2 size={18} />

            <span className="flex-1">{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss success message"
              className="cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* ALUMNI TABS */}
        {isAlumni && (
          <div className="mb-6 flex gap-6 border-b border-slate-200">
            {[
              ["explore", "Explore Jobs"],
              ["mine", "My Postings"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setTab(value)}
                className={`cursor-pointer border-b-2 px-1 pb-4 pt-2 text-sm font-semibold transition ${
                  tab === value
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* SEARCH AND FILTERS */}
        {tab === "explore" && (
          <section className="mb-8 w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_190px_190px]">
              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Job title, company or skills"
                aria-label="Search opportunities"
                autoComplete="off"
                style={{
                  paddingLeft: "16px",
                  backgroundImage: "none",
                }}
                className={`${inputClass} !pl-4`}
              />

              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value)
                }
                aria-label="Opportunity type"
                className={inputClass}
              >
                <option value="">All Types</option>
                <option value="Job">Jobs</option>
                <option value="Internship">
                  Internships
                </option>
              </select>

              <select
                value={mode}
                onChange={(event) =>
                  setMode(event.target.value)
                }
                aria-label="Work mode"
                className={inputClass}
              >
                <option value="">All Work Modes</option>
                <option value="Remote">Remote</option>
                <option value="On-site">On-site</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            {(search || type || mode) && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  <RotateCcw size={14} />
                  Clear Filters
                </button>
              </div>
            )}
          </section>
        )}

        {/* RESULTS HEADING */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-[#0b2347] sm:text-xl">
            {tab === "mine" ? "My Postings" : "Opportunities"}
          </h3>

          <span className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-slate-500">
            {displayedJobs.length} results
          </span>
        </div>

        {/* JOB RESULTS */}
        {loading || resultsLoading ? (
          <div className="flex min-h-[340px] w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
            <LoaderCircle
              size={21}
              className="animate-spin text-blue-600"
            />
            Loading opportunities...
          </div>
        ) : displayedJobs.length === 0 ? (
          <div className="flex min-h-[380px] w-full flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
            <div className="mb-5 flex h-17 w-17 items-center justify-center rounded-2xl bg-blue-50 p-4 text-blue-600">
              <BriefcaseBusiness size={32} />
            </div>

            <h3 className="text-xl font-extrabold text-[#0b2347]">
              No opportunities available
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {search || type || mode
                ? "No opportunities match your filters."
                : tab === "mine"
                ? "You have not posted any opportunities yet."
                : "Jobs and internships will appear here when they are posted."}
            </p>

            {tab === "explore" &&
              (search || type || mode) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 cursor-pointer rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Clear Filters
                </button>
              )}

            {tab === "mine" && isAlumni && (
              <button
                type="button"
                onClick={() => setShowPostForm(true)}
                className="mt-6 flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={17} />
                Post Opportunity
              </button>
            )}
          </div>
        ) : (
          <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {displayedJobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                isStudent={isStudent}
                isMine={tab === "mine"}
                busy={busy}
                onApply={(item) => {
                  setSelectedJob(item);
                  setError("");
                }}
                onApplications={viewApplications}
                onClose={closeJob}
              />
            ))}
          </div>
        )}
      </main>

      {/* POST JOB MODAL */}
      {showPostForm && isAlumni && (
        <Modal
          title="Post Opportunity"
          subtitle="Share a job or internship with students."
          wide
          onClose={() => setShowPostForm(false)}
        >
          <form onSubmit={submitJob} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Job Title *">
                <input
                  required
                  maxLength={120}
                  value={form.title}
                  onChange={(event) =>
                    updateForm("title", event.target.value)
                  }
                  placeholder="Software Developer"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Company *">
                <input
                  required
                  maxLength={120}
                  value={form.company}
                  onChange={(event) =>
                    updateForm("company", event.target.value)
                  }
                  placeholder="Company name"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Opportunity Type">
                <select
                  value={form.type}
                  onChange={(event) =>
                    updateForm("type", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="Job">Job</option>
                  <option value="Internship">
                    Internship
                  </option>
                </select>
              </FormField>

              <FormField label="Work Mode">
                <select
                  value={form.mode}
                  onChange={(event) =>
                    updateForm("mode", event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </FormField>

              <FormField label="Location *">
                <input
                  required
                  value={form.location}
                  onChange={(event) =>
                    updateForm("location", event.target.value)
                  }
                  placeholder="City or location"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Salary / Stipend">
                <input
                  value={form.salary}
                  onChange={(event) =>
                    updateForm("salary", event.target.value)
                  }
                  placeholder="₹20,000/month"
                  className={inputClass}
                />
              </FormField>

              <FormField label="Application Deadline">
                <input
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={form.deadline}
                  onChange={(event) =>
                    updateForm("deadline", event.target.value)
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Application URL">
                <input
                  type="url"
                  value={form.applyUrl}
                  onChange={(event) =>
                    updateForm("applyUrl", event.target.value)
                  }
                  placeholder="https://example.com"
                  className={inputClass}
                />
              </FormField>
            </div>

            <FormField label="Skills">
              <input
                value={form.skills}
                onChange={(event) =>
                  updateForm("skills", event.target.value)
                }
                placeholder="React, JavaScript, Node.js"
                className={inputClass}
              />
            </FormField>

            <FormField label="Description *">
              <textarea
                required
                rows={5}
                maxLength={5000}
                value={form.description}
                onChange={(event) =>
                  updateForm("description", event.target.value)
                }
                placeholder="Describe the role and requirements..."
                className={`${inputClass} h-auto min-h-[140px] py-3`}
              />
            </FormField>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
              <button
                type="button"
                onClick={() => setShowPostForm(false)}
                className="cursor-pointer rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={busy}
                className="cursor-pointer rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {busy ? "Publishing..." : "Publish"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* APPLY MODAL */}
      {selectedJob && (
        <Modal
          title="Apply for Opportunity"
          subtitle={`${selectedJob.title} · ${selectedJob.company}`}
          onClose={() => {
            setSelectedJob(null);
            setError("");
          }}
        >
          <form onSubmit={applyForJob} className="space-y-5">
            <FormField label="Resume URL *">
              <input
                type="url"
                required
                value={resumeUrl}
                onChange={(event) =>
                  setResumeUrl(event.target.value)
                }
                placeholder="https://..."
                className={inputClass}
              />
            </FormField>

            <FormField label="Cover Letter">
              <textarea
                rows={5}
                maxLength={3000}
                value={coverLetter}
                onChange={(event) =>
                  setCoverLetter(event.target.value)
                }
                placeholder="Write a short introduction..."
                className={`${inputClass} h-auto min-h-[130px] py-3`}
              />
            </FormField>

            {selectedJob.applyUrl && (
              <a
                href={selectedJob.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
              >
                <ExternalLink size={17} />
                Company Application Page
              </a>
            )}

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Send size={17} />
              {busy ? "Submitting..." : "Submit Application"}
            </button>
          </form>
        </Modal>
      )}

      {/* APPLICATIONS MODAL */}
      {applicationsJob && (
        <Modal
          title="Applications"
          subtitle={applicationsJob.title}
          wide
          onClose={() => setApplicationsJob(null)}
        >
          {error && (
            <p className="mb-4 text-sm text-red-600">{error}</p>
          )}

          {applications.length === 0 ? (
            <div className="py-14 text-center">
              <Users
                size={32}
                className="mx-auto text-slate-300"
              />

              <p className="mt-4 text-sm text-slate-500">
                No applications yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <div
                  key={application._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-slate-900">
                        {application.applicant?.name ||
                          "Student"}
                      </h4>

                      <p className="mt-1 text-xs text-slate-500">
                        {application.applicant?.email}
                      </p>
                    </div>

                    <select
                      value={application.status}
                      disabled={busy}
                      onChange={(event) =>
                        updateApplicationStatus(
                          application._id,
                          event.target.value
                        )
                      }
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="accepted">Accepted</option>
                      <option value="rejected">Rejected</option>
                    </select>
                  </div>

                  {application.coverLetter && (
                    <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                      {application.coverLetter}
                    </p>
                  )}

                  {application.resumeUrl && (
                    <a
                      href={application.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      <ExternalLink size={16} />
                      View Resume
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
