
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
  Check,
  ChevronLeft,
  Clock3,
  Edit3,
  ExternalLink,
  GraduationCap,
  Loader2,
  MapPin,
  Monitor,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const CATEGORIES = [
  "Workshop",
  "Seminar",
  "Hackathon",
  "Networking",
  "Alumni Meetup",
  "Cultural",
  "Sports",
  "Placement",
  "Other",
];

const EVENT_TYPES = ["Offline", "Online", "Hybrid"];

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Workshop",
  eventType: "Offline",
  date: "",
  endDate: "",
  venue: "",
  meetingLink: "",
  imageUrl: "",
  capacity: "",
};

const INPUT =
  "h-11 w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-slate-400";

async function api(path, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(`${API_URL}${path}`, {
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

function getId(value) {
  if (!value) return "";
  if (typeof value === "object") {
    return String(value._id || value.id || "");
  }
  return String(value);
}

function extractEvents(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.events)) return data.events;
  if (Array.isArray(data.data?.events)) {
    return data.data.events;
  }
  if (Array.isArray(data.data)) return data.data;
  return [];
}

function extractEvent(data) {
  return data?.event || data?.data?.event || data?.data;
}

function dateText(value) {
  if (!value) return "Date not available";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date not available";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function timeText(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function dateParts(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "---" };
  }

  return {
    day: date.toLocaleDateString("en-IN", {
      day: "2-digit",
    }),
    month: date
      .toLocaleDateString("en-IN", { month: "short" })
      .toUpperCase(),
  };
}

function toLocalInput(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const pad = (number) =>
    String(number).padStart(2, "0");

  return `${date.getFullYear()}-${pad(
    date.getMonth() + 1
  )}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function initials(name) {
  return String(name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function OrganizerAvatar({ user }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [user?.profileImage]);

  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xs font-bold text-blue-700">
      {user?.profileImage && !failed ? (
        <img
          src={user.profileImage}
          alt={user.name || "Organizer"}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(user?.name)
      )}
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <label className="flex min-w-0 flex-col gap-2">
      <span className="text-[13px] font-semibold text-slate-700">
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </span>
      {children}
    </label>
  );
}

function EventActions({
  event,
  busy,
  onJoin,
  onLeave,
  onEdit,
  onDelete,
  compact = false,
}) {
  const past =
    !!event.date &&
    new Date(event.date).getTime() < Date.now();

  const full =
    event.capacity != null &&
    Number(event.capacity) > 0 &&
    Number(event.attendeeCount || 0) >=
      Number(event.capacity);

  const buttonClass = compact
    ? "h-9 px-3 text-xs"
    : "h-11 px-5 text-sm";

  if (event.isOwner) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(event)}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 ${buttonClass}`}
        >
          <Edit3 size={15} />
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete(event)}
          disabled={busy}
          className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-200 bg-white font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 ${buttonClass}`}
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>
    );
  }

  if (event.isJoined) {
    return (
      <button
        type="button"
        onClick={() => onLeave(event)}
        disabled={busy}
        className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50 ${buttonClass}`}
      >
        {busy ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <Check size={15} />
        )}
        Joined · Leave
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onJoin(event)}
      disabled={busy || past || full}
      className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1554b4] font-semibold text-white transition hover:bg-[#103f8a] disabled:cursor-not-allowed disabled:bg-slate-300 ${buttonClass}`}
    >
      {busy ? (
        <Loader2 size={15} className="animate-spin" />
      ) : past ? (
        "Event Ended"
      ) : full ? (
        "Event Full"
      ) : (
        "Join Event"
      )}
    </button>
  );
}

function EventCard({
  event,
  busy,
  onOpen,
  onJoin,
  onLeave,
  onEdit,
  onDelete,
}) {
  const { day, month } = dateParts(event.date);

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-blue-200 hover:shadow-sm">
      {event.imageUrl ? (
        <img
          src={event.imageUrl}
          alt={event.title}
          loading="lazy"
          className="h-40 w-full bg-slate-100 object-cover"
        />
      ) : (
        <div className="flex h-28 items-center justify-between border-b border-blue-100 bg-[#f0f5fc] px-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#1554b4]">
            <CalendarDays size={24} />
          </div>
          <span className="text-xs font-semibold text-[#1554b4]">
            {event.category}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
            <span className="text-[10px] font-bold text-blue-600">
              {month}
            </span>
            <span className="text-xl font-extrabold text-[#10284b]">
              {day}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onOpen(event)}
              className="line-clamp-2 cursor-pointer text-left text-[15px] font-bold leading-6 text-[#10284b] hover:text-blue-600"
            >
              {event.title}
            </button>
            <p className="mt-1 text-xs text-slate-500">
              {event.category} · {event.eventType}
            </p>
          </div>
        </div>

        <p className="mt-4 line-clamp-2 min-h-10 text-[13px] leading-5 text-slate-600">
          {event.description}
        </p>

        <div className="mt-4 space-y-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <Clock3 size={15} className="text-slate-400" />
            <span>
              {dateText(event.date)} ·{" "}
              {timeText(event.date)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {event.eventType === "Online" ? (
              <Monitor
                size={15}
                className="text-slate-400"
              />
            ) : (
              <MapPin
                size={15}
                className="text-slate-400"
              />
            )}
            <span className="truncate">
              {event.eventType === "Online"
                ? "Online Event"
                : event.venue || "Venue not specified"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Users size={15} className="text-slate-400" />
            <span>
              {event.attendeeCount || 0}
              {event.capacity
                ? ` / ${event.capacity}`
                : ""}{" "}
              attending
            </span>
          </div>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center gap-2.5 border-t border-slate-100 pt-4">
            <OrganizerAvatar user={event.organizer} />

            <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-600">
              {event.organizer?.name || "Organizer"}
            </span>

            {event.isOwner && (
              <span className="text-[11px] font-semibold text-blue-600">
                Your Event
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpen(event)}
              className="flex h-9 cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#1554b4] hover:text-[#103f8a]"
            >
              View Details
              <ChevronLeft
                size={14}
                className="rotate-180"
              />
            </button>

            <EventActions
              event={event}
              busy={busy}
              onJoin={onJoin}
              onLeave={onLeave}
              onEdit={onEdit}
              onDelete={onDelete}
              compact
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Events() {
  const navigate = useNavigate();

  const [view, setView] = useState("list");
  const [tab, setTab] = useState("explore");
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [eventType, setEventType] = useState("All");
  const [status, setStatus] = useState("upcoming");

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState("");
  const [activeEvent, setActiveEvent] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const endpoint =
        tab === "mine"
          ? "/api/events/mine"
          : tab === "joined"
          ? "/api/events/joined"
          : `/api/events?status=${encodeURIComponent(
              status
            )}`;

      const data = await api(endpoint);
      setEvents(extractEvents(data));
    } catch (err) {
      setError(err.message);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [tab, status]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const matchesSearch =
        !query ||
        [
          event.title,
          event.description,
          event.venue,
          event.college,
          event.organizer?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        category === "All" ||
        event.category === category;

      const matchesType =
        eventType === "All" ||
        event.eventType === eventType;

      const matchesStatus =
        tab === "explore" ||
        status === "all" ||
        (status === "upcoming"
          ? new Date(event.date) >= new Date()
          : new Date(event.date) < new Date());

      return (
        matchesSearch &&
        matchesCategory &&
        matchesType &&
        matchesStatus
      );
    });
  }, [
    events,
    search,
    category,
    eventType,
    status,
    tab,
  ]);

  function notify(message) {
    setSuccess(message);
    setError("");
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM });
    setEditingId("");
    setError("");
    setSuccess("");
    setView("form");
    window.scrollTo(0, 0);
  }

  function openEdit(event) {
    setEditingId(getId(event));

    setForm({
      title: event.title || "",
      description: event.description || "",
      category: event.category || "Other",
      eventType: event.eventType || "Offline",
      date: toLocalInput(event.date),
      endDate: toLocalInput(event.endDate),
      venue: event.venue || "",
      meetingLink: event.meetingLink || "",
      imageUrl: event.imageUrl || "",
      capacity:
        event.capacity == null
          ? ""
          : String(event.capacity),
    });

    setError("");
    setSuccess("");
    setView("form");
    window.scrollTo(0, 0);
  }

  function updateField(name, value) {
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function backToList() {
    setView("list");
    setActiveEvent(null);
    setError("");
    window.scrollTo(0, 0);
  }

  async function saveEvent(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Enter an event title.");
      return;
    }

    if (!form.description.trim()) {
      setError("Enter an event description.");
      return;
    }

    if (!form.date) {
      setError("Select an event date.");
      return;
    }

    if (
      form.endDate &&
      new Date(form.endDate) < new Date(form.date)
    ) {
      setError("End date cannot be before start date.");
      return;
    }

    if (
      form.eventType !== "Online" &&
      !form.venue.trim()
    ) {
      setError("Enter the event venue.");
      return;
    }

    if (
      form.eventType !== "Offline" &&
      !form.meetingLink.trim()
    ) {
      setError("Enter the meeting link.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        date: new Date(form.date).toISOString(),
        endDate: form.endDate
          ? new Date(form.endDate).toISOString()
          : null,
        capacity: form.capacity
          ? Number(form.capacity)
          : null,
      };

      await api(
        editingId
          ? `/api/events/${editingId}`
          : "/api/events",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify(payload),
        }
      );

      setView("list");
      setTab("mine");
      setStatus("all");
      setActiveEvent(null);

      notify(
        editingId
          ? "Event updated successfully."
          : "Event created successfully."
      );

      if (tab === "mine" && status === "all") {
        await loadEvents();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function changeMembership(event, action) {
    const id = getId(event);
    if (!id || busyId) return;

    setBusyId(id);
    setError("");

    try {
      const data = await api(
        `/api/events/${id}/${action}`,
        { method: "POST" }
      );

      const updated = extractEvent(data);

      if (updated && getId(updated) === id) {
        setEvents((previous) =>
          previous.map((item) =>
            getId(item) === id ? updated : item
          )
        );

        setActiveEvent((previous) =>
          previous && getId(previous) === id
            ? updated
            : previous
        );
      } else {
        await loadEvents();

        setActiveEvent((previous) =>
          previous && getId(previous) === id
            ? {
                ...previous,
                isJoined: action === "join",
                attendeeCount: Math.max(
                  0,
                  Number(previous.attendeeCount || 0) +
                    (action === "join" ? 1 : -1)
                ),
              }
            : previous
        );
      }

      notify(
        action === "join"
          ? "Joined event successfully."
          : "Left event successfully."
      );

      if (tab === "joined" && action === "leave") {
        await loadEvents();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function deleteEvent(event) {
    const id = getId(event);
    if (!id || busyId) return;

    if (
      !window.confirm(
        `Delete "${event.title}"? This cannot be undone.`
      )
    ) {
      return;
    }

    setBusyId(id);
    setError("");

    try {
      await api(`/api/events/${id}`, {
        method: "DELETE",
      });

      setEvents((previous) =>
        previous.filter((item) => getId(item) !== id)
      );

      if (getId(activeEvent) === id) {
        setActiveEvent(null);
        setView("list");
      }

      notify("Event deleted successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  function openDetails(event) {
    setActiveEvent(event);
    setError("");
    setView("details");
    window.scrollTo(0, 0);
  }

  return (
    <div className="min-h-screen w-full bg-[#f7f9fc] text-slate-800">
      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-30 flex min-h-[72px] w-full items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#123b78] text-white">
            <GraduationCap size={22} />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-extrabold tracking-tight text-[#10284b]">
              NextGen{" "}
              <span className="text-[#1554b4]">
                Meetup
              </span>
            </h1>
            <p className="text-[11px] text-slate-500">
              Events & Meetups
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:px-4"
        >
          <ArrowLeft size={15} />
          Dashboard
        </button>
      </header>

      {/* CONTENT */}
      <main className="w-full px-4 py-5 sm:px-6 lg:px-8">
        {/* PAGE HEADING */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {view !== "list" && (
              <button
                type="button"
                onClick={backToList}
                aria-label="Back to events"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft size={19} />
              </button>
            )}

            <h2 className="text-xl font-bold tracking-tight text-[#10284b] sm:text-[23px]">
              {view === "form"
                ? editingId
                  ? "Edit Event"
                  : "Create Event"
                : view === "details"
                ? "Event Details"
                : "Events & Meetups"}
            </h2>
          </div>

          {view === "list" && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadEvents}
                title="Refresh events"
                aria-label="Refresh events"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
              </button>

              <button
                type="button"
                onClick={openCreate}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#1554b4] px-4 text-xs font-semibold text-white hover:bg-[#103f8a]"
              >
                <Plus size={17} />
                Create Event
              </button>
            </div>
          )}
        </div>

        {/* NOTIFICATIONS */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="cursor-pointer"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
            <span className="flex items-center gap-2">
              <Check size={16} />
              {success}
            </span>
            <button
              type="button"
              onClick={() => setSuccess("")}
              aria-label="Dismiss message"
              className="cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* EVENTS LIST */}
        {view === "list" && (
          <>
            {/* TABS */}
            <div className="mb-4 flex items-center gap-6 overflow-x-auto border-b border-slate-200">
              {[
                ["explore", "Explore Events"],
                ["mine", "My Events"],
                ["joined", "Joined Events"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setTab(value);
                    setSuccess("");
                  }}
                  className={`shrink-0 cursor-pointer border-b-2 px-1 pb-3 text-[13px] font-semibold transition ${
                    tab === value
                      ? "border-[#1554b4] text-[#1554b4]"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* FILTERS */}
            <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex h-10 min-w-[180px] flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3">
                <Search
                  size={16}
                  className="shrink-0 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search events"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
                className="h-10 min-w-[140px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={eventType}
                onChange={(event) =>
                  setEventType(event.target.value)
                }
                className="h-10 min-w-[125px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="All">All Types</option>
                {EVENT_TYPES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={(event) =>
                  setStatus(event.target.value)
                }
                className="h-10 min-w-[115px] cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="upcoming">Upcoming</option>
                <option value="past">Past</option>
                <option value="all">All Events</option>
              </select>
            </div>

            {/* RESULTS */}
            {loading ? (
              <div className="flex min-h-[280px] items-center justify-center gap-3 text-sm text-slate-500">
                <Loader2
                  size={20}
                  className="animate-spin text-[#1554b4]"
                />
                Loading events...
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-[#1554b4]">
                  <CalendarDays size={26} />
                </div>

                <h3 className="mt-4 text-base font-bold text-[#10284b]">
                  No events found
                </h3>

                <p className="mt-1.5 text-sm text-slate-500">
                  Try changing your filters.
                </p>

                <button
                  type="button"
                  onClick={openCreate}
                  className="mt-4 flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#1554b4] px-4 text-xs font-semibold text-white hover:bg-[#103f8a]"
                >
                  <Plus size={16} />
                  Create Event
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {filteredEvents.map((event) => (
                  <EventCard
                    key={getId(event)}
                    event={event}
                    busy={busyId === getId(event)}
                    onOpen={openDetails}
                    onJoin={(item) =>
                      changeMembership(item, "join")
                    }
                    onLeave={(item) =>
                      changeMembership(item, "leave")
                    }
                    onEdit={openEdit}
                    onDelete={deleteEvent}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* CREATE / EDIT */}
        {view === "form" && (
          <form
            onSubmit={saveEvent}
            className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <h3 className="text-[15px] font-bold text-[#10284b]">
                Event Information
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
              <div className="sm:col-span-2">
                <FormField label="Event Title" required>
                  <input
                    required
                    maxLength={150}
                    value={form.title}
                    onChange={(event) =>
                      updateField("title", event.target.value)
                    }
                    placeholder="Enter event title"
                    className={INPUT}
                  />
                </FormField>
              </div>

              <FormField label="Category" required>
                <select
                  value={form.category}
                  onChange={(event) =>
                    updateField(
                      "category",
                      event.target.value
                    )
                  }
                  className={`${INPUT} cursor-pointer`}
                >
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Event Type" required>
                <select
                  value={form.eventType}
                  onChange={(event) =>
                    updateField(
                      "eventType",
                      event.target.value
                    )
                  }
                  className={`${INPUT} cursor-pointer`}
                >
                  {EVENT_TYPES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Start Date & Time" required>
                <input
                  type="datetime-local"
                  required
                  value={form.date}
                  onChange={(event) =>
                    updateField("date", event.target.value)
                  }
                  className={INPUT}
                />
              </FormField>

              <FormField label="End Date & Time">
                <input
                  type="datetime-local"
                  value={form.endDate}
                  onChange={(event) =>
                    updateField(
                      "endDate",
                      event.target.value
                    )
                  }
                  className={INPUT}
                />
              </FormField>

              {form.eventType !== "Online" && (
                <FormField label="Venue" required>
                  <input
                    required
                    value={form.venue}
                    onChange={(event) =>
                      updateField(
                        "venue",
                        event.target.value
                      )
                    }
                    placeholder="Enter event location"
                    className={INPUT}
                  />
                </FormField>
              )}

              {form.eventType !== "Offline" && (
                <FormField label="Meeting Link" required>
                  <input
                    type="url"
                    required
                    value={form.meetingLink}
                    onChange={(event) =>
                      updateField(
                        "meetingLink",
                        event.target.value
                      )
                    }
                    placeholder="https://..."
                    className={INPUT}
                  />
                </FormField>
              )}

              <FormField label="Maximum Attendees">
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={form.capacity}
                  onChange={(event) =>
                    updateField(
                      "capacity",
                      event.target.value
                    )
                  }
                  placeholder="Unlimited"
                  className={INPUT}
                />
              </FormField>

              <FormField label="Event Image URL">
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(event) =>
                    updateField(
                      "imageUrl",
                      event.target.value
                    )
                  }
                  placeholder="https://..."
                  className={INPUT}
                />
              </FormField>

              <div className="sm:col-span-2">
                <FormField label="Description" required>
                  <textarea
                    required
                    rows={6}
                    maxLength={5000}
                    value={form.description}
                    onChange={(event) =>
                      updateField(
                        "description",
                        event.target.value
                      )
                    }
                    placeholder="Enter event details"
                    className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm leading-6 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </FormField>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 bg-[#fafbfd] px-5 py-4 sm:px-6">
              <button
                type="button"
                onClick={backToList}
                className="h-10 cursor-pointer rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#1554b4] px-5 text-sm font-semibold text-white hover:bg-[#103f8a] disabled:opacity-50"
              >
                {saving && (
                  <Loader2
                    size={16}
                    className="animate-spin"
                  />
                )}
                {editingId
                  ? "Save Changes"
                  : "Create Event"}
              </button>
            </div>
          </form>
        )}

        {/* DETAILS */}
        {view === "details" && activeEvent && (
          <article className="w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
            {activeEvent.imageUrl && (
              <img
                src={activeEvent.imageUrl}
                alt={activeEvent.title}
                className="h-52 w-full object-cover sm:h-64"
              />
            )}

            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="rounded-md bg-blue-50 px-3 py-1.5 text-[#1554b4]">
                  {activeEvent.category}
                </span>
                <span className="rounded-md bg-slate-100 px-3 py-1.5 text-slate-600">
                  {activeEvent.eventType}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-bold leading-tight text-[#10284b]">
                {activeEvent.title}
              </h3>

              <div className="mt-6 grid grid-cols-1 gap-5 border-b border-slate-100 pb-6 sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-3">
                  <CalendarDays
                    size={19}
                    className="shrink-0 text-[#1554b4]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {dateText(activeEvent.date)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {timeText(activeEvent.date)}
                      {activeEvent.endDate
                        ? ` – ${timeText(activeEvent.endDate)}`
                        : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin
                    size={19}
                    className="shrink-0 text-[#1554b4]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {activeEvent.eventType === "Online"
                        ? "Online Event"
                        : activeEvent.venue ||
                          "Venue not specified"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Location
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Users
                    size={19}
                    className="shrink-0 text-[#1554b4]"
                  />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {activeEvent.attendeeCount || 0}
                      {activeEvent.capacity
                        ? ` / ${activeEvent.capacity}`
                        : ""}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Attendees
                    </p>
                  </div>
                </div>
              </div>

              <h4 className="mt-6 text-[15px] font-bold text-[#10284b]">
                About Event
              </h4>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                {activeEvent.description}
              </p>

              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
                <OrganizerAvatar
                  user={activeEvent.organizer}
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {activeEvent.organizer?.name ||
                      "Organizer"}
                  </p>
                  <p className="text-xs text-slate-500">
                    Event Organizer
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <EventActions
                  event={activeEvent}
                  busy={
                    busyId === getId(activeEvent)
                  }
                  onJoin={(item) =>
                    changeMembership(item, "join")
                  }
                  onLeave={(item) =>
                    changeMembership(item, "leave")
                  }
                  onEdit={openEdit}
                  onDelete={deleteEvent}
                />

                {activeEvent.meetingLink && (
                  <a
                    href={activeEvent.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <ExternalLink size={16} />
                    Meeting Link
                  </a>
                )}
              </div>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}
