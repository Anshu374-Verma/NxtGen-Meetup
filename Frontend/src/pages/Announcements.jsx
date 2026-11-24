
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  ChevronRight,
  Edit3,
  Loader2,
  Megaphone,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";

// ====================================
// CONFIG
// ====================================

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

const CATEGORIES = [
  "General",
  "Academic",
  "Placement",
  "Event",
  "Exam",
  "Scholarship",
  "Important",
  "Other",
];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "General",
  imageUrl: "",
};

const primaryButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60";

const outlineButton =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

// ====================================
// API HELPERS
// ====================================

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_BASE}${path}`, {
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

function getId(item) {
  if (!item) return "";

  if (typeof item === "string") return item;

  return String(item._id || item.id || "");
}

function getList(data) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.announcements)) {
    return data.announcements;
  }

  if (Array.isArray(data?.data?.announcements)) {
    return data.data.announcements;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
}

function getOne(data) {
  return (
    data?.announcement ||
    data?.data?.announcement ||
    data?.data ||
    null
  );
}

function formatDate(date) {
  if (!date) return "Recent";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Recent";
  }

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  return String(name || "Member")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();
}

// ====================================
// ANNOUNCEMENT CARD
// ====================================

function AnnouncementCard({
  item,
  onView,
  onEdit,
  onDelete,
  canManage,
  deleting,
}) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md">
      {item.imageUrl && (
        <button
          type="button"
          onClick={() => onView(item)}
          className="block w-full cursor-pointer overflow-hidden"
        >
          <img
            src={item.imageUrl}
            alt={item.title || "Announcement"}
            loading="lazy"
            className="h-48 w-full object-cover"
          />
        </button>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {item.category || "General"}
          </span>

          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <CalendarDays size={14} />
            {formatDate(item.createdAt)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onView(item)}
          className="mt-4 cursor-pointer text-left"
        >
          <h3 className="line-clamp-2 text-lg font-bold leading-6 text-[#0b2347] hover:text-blue-600">
            {item.title}
          </h3>
        </button>

        <p className="mt-3 line-clamp-4 flex-1 whitespace-pre-line break-words text-sm leading-6 text-slate-500">
          {item.description}
        </p>

        <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
            {getInitials(item.author?.name)}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-700">
              {item.author?.name || "Member"}
            </p>

            <p className="truncate text-xs text-slate-400">
              {item.college || "NextGen Meetup"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onView(item)}
            className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View Details
            <ChevronRight size={16} />
          </button>

          {canManage && (
            <div className="flex gap-2">
              <button
                type="button"
                title="Edit announcement"
                onClick={() => onEdit(item)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-blue-50 hover:text-blue-600"
              >
                <Edit3 size={16} />
              </button>

              <button
                type="button"
                title="Delete announcement"
                disabled={deleting}
                onClick={() => onDelete(item)}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-red-100 text-red-500 hover:bg-red-50 disabled:opacity-50"
              >
                {deleting ? (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Trash2 size={16} />
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

// ====================================
// MAIN COMPONENT
// ====================================

export default function Announcements() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("all");
  const [page, setPage] = useState("list");

  const [announcements, setAnnouncements] =
    useState([]);

  const [currentUserId, setCurrentUserId] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [form, setForm] = useState({
    ...EMPTY_FORM,
  });

  const [editingId, setEditingId] = useState("");
  const [selected, setSelected] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ====================================
  // CURRENT USER
  // ====================================

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const data = await apiRequest("/api/auth/me");

        const user =
          data?.user ||
          data?.data?.user ||
          data?.data ||
          data;

        if (active) {
          setCurrentUserId(getId(user));
        }
      } catch {
        // Listing remains available.
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  // ====================================
  // FETCH ANNOUNCEMENTS
  // ====================================

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const endpoint =
        tab === "mine"
          ? "/api/announcements/mine"
          : "/api/announcements";

      const data = await apiRequest(endpoint);

      setAnnouncements(getList(data));
    } catch (err) {
      setAnnouncements([]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  // ====================================
  // OWNERSHIP
  // ====================================

  function canManage(item) {
    if (tab === "mine") return true;

    const authorId = getId(item?.author);

    return Boolean(
      currentUserId &&
        authorId &&
        currentUserId === authorId
    );
  }

  // ====================================
  // FILTER
  // ====================================

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return announcements
      .filter((item) => {
        const text = [
          item.title,
          item.description,
          item.category,
          item.author?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return (
          (!query || text.includes(query)) &&
          (category === "All" ||
            item.category === category)
        );
      })
      .sort((a, b) => {
        if (
          Boolean(a.isPinned) !== Boolean(b.isPinned)
        ) {
          return a.isPinned ? -1 : 1;
        }

        return (
          new Date(b.createdAt) -
          new Date(a.createdAt)
        );
      });
  }, [announcements, search, category]);

  // ====================================
  // NAVIGATION
  // ====================================

  function backToList() {
    setPage("list");
    setSelected(null);
    setError("");
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM });
    setEditingId("");
    setError("");
    setSuccess("");
    setPage("form");
  }

  function openEdit(item) {
    setForm({
      title: item.title || "",
      description: item.description || "",
      category: item.category || "General",
      imageUrl: item.imageUrl || "",
    });

    setEditingId(getId(item));
    setError("");
    setSuccess("");
    setPage("form");
  }

  async function openDetails(item) {
    setSelected(item);
    setPage("details");
    setError("");

    try {
      const data = await apiRequest(
        `/api/announcements/${getId(item)}`
      );

      const detail = getOne(data);

      if (
        detail &&
        typeof detail === "object" &&
        !Array.isArray(detail)
      ) {
        setSelected(detail);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  function updateForm(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // ====================================
  // SAVE
  // ====================================

  async function handleSave(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      imageUrl: form.imageUrl.trim(),
    };

    if (!payload.title || !payload.description) {
      setError(
        "Title and description are required."
      );
      return;
    }

    setSaving(true);

    try {
      const wasEditing = Boolean(editingId);

      await apiRequest(
        wasEditing
          ? `/api/announcements/${editingId}`
          : "/api/announcements",
        {
          method: wasEditing ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setForm({ ...EMPTY_FORM });
      setEditingId("");
      setSelected(null);
      setPage("list");

      setSuccess(
        wasEditing
          ? "Announcement updated successfully."
          : "Announcement created successfully."
      );

      if (tab === "mine") {
        await fetchAnnouncements();
      } else {
        setTab("mine");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // ====================================
  // DELETE
  // ====================================

  async function handleDelete(item) {
    const id = getId(item);

    if (!id || deletingId) return;

    if (
      !window.confirm(
        `Delete "${item.title}"?`
      )
    ) {
      return;
    }

    setDeletingId(id);
    setError("");

    try {
      await apiRequest(
        `/api/announcements/${id}`,
        {
          method: "DELETE",
        }
      );

      setAnnouncements((previous) =>
        previous.filter(
          (announcement) =>
            getId(announcement) !== id
        )
      );

      if (getId(selected) === id) {
        setSelected(null);
        setPage("list");
      }

      setSuccess(
        "Announcement deleted successfully."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId("");
    }
  }

  // ====================================
  // UI
  // ====================================

  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden bg-[#f6f8fc] text-slate-800">
      {/* HEADER */}

      <header className="flex min-h-[76px] w-full shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0b2347] text-white">
            <Megaphone size={22} />
          </div>

          <div>
            <h1 className="text-lg font-extrabold text-[#0b2347]">
              NextGen{" "}
              <span className="text-blue-600">
                Meetup
              </span>
            </h1>

            <p className="text-[11px] text-slate-500">
              CONNECT · LEARN · GROW
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className={outlineButton}
        >
          <ArrowLeft size={16} />
          Dashboard
        </button>
      </header>

      {/* FULL WIDTH MAIN */}

      <main className="flex w-full flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
        {/* TITLE ROW */}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {page !== "list" && (
              <button
                type="button"
                onClick={backToList}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50"
              >
                <ArrowLeft size={18} />
              </button>
            )}

            <div>
              <h2 className="text-2xl font-extrabold text-[#0b2347] sm:text-3xl">
                {page === "form"
                  ? editingId
                    ? "Edit Announcement"
                    : "Create Announcement"
                  : page === "details"
                    ? "Announcement Details"
                    : "Announcements"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Stay updated with your college community.
              </p>
            </div>
          </div>

          {page === "list" && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                title="Refresh"
                onClick={fetchAnnouncements}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw
                  size={17}
                  className={
                    loading ? "animate-spin" : ""
                  }
                />
              </button>

              <button
                type="button"
                onClick={openCreate}
                className={primaryButton}
              >
                <Plus size={17} />
                Create Announcement
              </button>
            </div>
          )}
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => setError("")}
              className="cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* SUCCESS */}

        {success && (
          <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <span>{success}</span>

            <button
              type="button"
              onClick={() => setSuccess("")}
              className="cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* LIST VIEW */}

        {page === "list" && (
          <div className="flex min-h-0 w-full flex-1 flex-col">
            {/* TABS */}

            <div className="mb-5 flex shrink-0 gap-8 overflow-x-auto border-b border-slate-200">
              <button
                type="button"
                onClick={() => setTab("all")}
                className={`shrink-0 cursor-pointer border-b-2 pb-3 text-sm font-semibold ${
                  tab === "all"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                All Announcements
              </button>

              <button
                type="button"
                onClick={() => setTab("mine")}
                className={`shrink-0 cursor-pointer border-b-2 pb-3 text-sm font-semibold ${
                  tab === "mine"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                My Announcements
              </button>
            </div>

            {/* FILTER BAR */}

            <div className="mb-5 flex w-full shrink-0 flex-col gap-3 sm:flex-row">
              <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4">
                <Search
                  size={18}
                  className="shrink-0 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search announcements..."
                  className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none"
                />
              </div>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
                className="h-12 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none sm:w-52"
              >
                <option value="All">
                  All Categories
                </option>

                {CATEGORIES.map((item) => (
                  <option
                    key={item}
                    value={item}
                  >
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* FULL HEIGHT CONTENT */}

            <div className="flex min-h-[calc(100vh-310px)] w-full flex-1 flex-col">
              {loading ? (
                <div className="flex min-h-[calc(100vh-310px)] flex-1 items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white text-sm text-slate-500">
                  <Loader2
                    size={24}
                    className="animate-spin text-blue-600"
                  />
                  Loading announcements...
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex min-h-[calc(100vh-310px)] w-full flex-1 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Megaphone size={30} />
                  </div>

                  <h3 className="mt-5 text-xl font-bold text-[#0b2347]">
                    No Announcements Found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    No updates available yet.
                  </p>

                  <button
                    type="button"
                    onClick={openCreate}
                    className={`mt-6 ${primaryButton}`}
                  >
                    <Plus size={17} />
                    Create Announcement
                  </button>
                </div>
              ) : (
                <div className="grid w-full grid-cols-1 content-start gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                  {filtered.map((item) => (
                    <AnnouncementCard
                      key={getId(item)}
                      item={item}
                      onView={openDetails}
                      onEdit={openEdit}
                      onDelete={handleDelete}
                      canManage={canManage(item)}
                      deleting={
                        deletingId === getId(item)
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CREATE / EDIT FORM */}

        {page === "form" && (
          <form
            onSubmit={handleSave}
            className="flex w-full flex-1 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <div className="border-b border-slate-100 px-6 py-5">
              <h3 className="text-lg font-bold text-[#0b2347]">
                Announcement Information
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Share important updates with your college community.
              </p>
            </div>

            <div className="grid w-full flex-1 grid-cols-1 content-start gap-5 p-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Announcement Title *
                </label>

                <input
                  required
                  maxLength={150}
                  value={form.title}
                  onChange={(event) =>
                    updateForm(
                      "title",
                      event.target.value
                    )
                  }
                  placeholder="Enter announcement title"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Category
                </label>

                <select
                  value={form.category}
                  onChange={(event) =>
                    updateForm(
                      "category",
                      event.target.value
                    )
                  }
                  className={`${fieldClass} cursor-pointer`}
                >
                  {CATEGORIES.map((item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Image URL (Optional)
                </label>

                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) =>
                    updateForm(
                      "imageUrl",
                      event.target.value
                    )
                  }
                  placeholder="https://example.com/image.jpg"
                  className={fieldClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Description *
                </label>

                <textarea
                  required
                  rows={9}
                  value={form.description}
                  onChange={(event) =>
                    updateForm(
                      "description",
                      event.target.value
                    )
                  }
                  placeholder="Write announcement details..."
                  className={`${fieldClass} resize-y leading-6`}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5">
              <button
                type="button"
                onClick={backToList}
                className={outlineButton}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className={primaryButton}
              >
                {saving && (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                )}

                {editingId
                  ? "Save Changes"
                  : "Publish Announcement"}
              </button>
            </div>
          </form>
        )}

        {/* DETAILS VIEW */}

        {page === "details" && selected && (
          <article className="flex w-full flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {selected.imageUrl && (
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="max-h-[360px] w-full object-cover"
              />
            )}

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div>
                <span className="rounded-lg bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  {selected.category || "General"}
                </span>

                <h2 className="mt-5 break-words text-2xl font-extrabold text-[#0b2347] sm:text-3xl">
                  {selected.title}
                </h2>

                <div className="mt-4 flex flex-wrap items-center gap-3 border-b border-slate-100 pb-5 text-sm text-slate-500">
                  <CalendarDays size={16} />
                  {formatDate(selected.createdAt)}

                  <span>
                    By{" "}
                    {selected.author?.name ||
                      "Member"}
                  </span>
                </div>

                <p className="mt-7 whitespace-pre-wrap break-words text-sm leading-8 text-slate-600">
                  {selected.description}
                </p>
              </div>

              {canManage(selected) && (
                <div className="mt-auto flex flex-wrap gap-3 border-t border-slate-100 pt-6">
                  <button
                    type="button"
                    onClick={() =>
                      openEdit(selected)
                    }
                    className={outlineButton}
                  >
                    <Edit3 size={16} />
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(selected)
                    }
                    disabled={
                      deletingId ===
                      getId(selected)
                    }
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              )}
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
