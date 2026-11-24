
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  MapPin,
  RefreshCw,
  Search,
  UserRoundPlus,
  UsersRound,
  X,
} from "lucide-react";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

// API helper
async function api(path, options = {}) {
  const token = localStorage
    .getItem("token")
    ?.replace(/^Bearer\s+/i, "");

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.body ? { "Content-Type": "application/json" } : {}),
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

function extractArray(data, keys) {
  if (Array.isArray(data)) return data;

  const root = data?.data || data;

  if (Array.isArray(root)) return root;

  for (const key of keys) {
    if (Array.isArray(root?.[key])) return root[key];
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
}

function getId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  return String(value._id || value.id || "");
}

function getName(person) {
  return person?.name || person?.fullName || "Member";
}

function getImage(person) {
  return (
    person?.profileImage ||
    person?.avatar ||
    person?.photo ||
    ""
  );
}

function getBranch(person) {
  return person?.department || person?.branch || "";
}

function getBatch(person) {
  return person?.batchYear || person?.batch || "";
}

function Avatar({ person = {}, size = "md" }) {
  const [failed, setFailed] = useState(false);
  const image = getImage(person);
  const name = getName(person);

  useEffect(() => {
    setFailed(false);
  }, [image]);

  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();

  const dimensions =
    size === "lg"
      ? "h-[72px] w-[72px] text-xl"
      : "h-11 w-11 text-sm";

  if (image && !failed) {
    return (
      <img
        src={image}
        alt={name}
        onError={() => setFailed(true)}
        className={`${dimensions} shrink-0 rounded-2xl border border-slate-200 object-cover`}
      />
    );
  }

  return (
    <div
      className={`${dimensions} flex shrink-0 items-center justify-center rounded-2xl bg-blue-50 font-bold text-blue-700`}
    >
      {initials}
    </div>
  );
}

function ProfileCard({
  person,
  status,
  connected,
  busy,
  onView,
  onConnect,
}) {
  const branch = getBranch(person);
  const batch = getBatch(person);
  const job =
    person.jobRole ||
    person.designation ||
    person.headline ||
    "";
  const company =
    person.company || person.currentCompany || "";
  const location = person.location || "";

  const isConnected = connected || status === "accepted";
  const isPending = status === "pending";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:border-blue-200 hover:shadow-md">
      <div className="h-24 bg-gradient-to-r from-blue-100 via-blue-50 to-slate-50" />

      <div className="-mt-9 flex flex-1 flex-col px-5 pb-5">
        <div className="flex items-end justify-between">
          <div className="rounded-2xl border-4 border-white bg-white">
            <Avatar person={person} size="lg" />
          </div>

          {person.verificationStatus === "verified" && (
            <span className="mb-2 flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={13} />
              Verified
            </span>
          )}
        </div>

        <div className="mt-3">
          <h3 className="truncate text-lg font-bold text-slate-900">
            {getName(person)}
          </h3>
          <p className="mt-1 text-xs font-semibold text-blue-600">
            Alumni
          </p>
        </div>

        {(job || company) && (
          <div className="mt-4 space-y-1">
            {job && (
              <p className="truncate text-sm font-semibold text-slate-700">
                {job}
              </p>
            )}
            {company && (
              <p className="flex items-center gap-2 truncate text-xs text-slate-500">
                <BriefcaseBusiness size={14} />
                {company}
              </p>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-1 flex-col gap-3 border-t border-slate-100 pt-4">
          {branch && (
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <GraduationCap
                size={17}
                className="shrink-0 text-slate-400"
              />
              <span className="truncate">{branch}</span>
            </div>
          )}

          {batch && (
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <CalendarDays
                size={16}
                className="shrink-0 text-slate-400"
              />
              <span>Batch {batch}</span>
            </div>
          )}

          {location && (
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <MapPin
                size={16}
                className="shrink-0 text-slate-400"
              />
              <span className="truncate">{location}</span>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onView}
            className="h-11 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-blue-50"
          >
            View Profile
          </button>

          <button
            type="button"
            onClick={onConnect}
            disabled={
              busy ||
              isPending ||
              isConnected ||
              status === "rejected"
            }
            className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
          >
            {isConnected ? (
              <>
                <Check size={16} />
                Connected
              </>
            ) : isPending ? (
              <>
                <Check size={16} />
                Requested
              </>
            ) : status === "rejected" ? (
              "Rejected"
            ) : busy ? (
              "Sending..."
            ) : (
              <>
                <UserRoundPlus size={16} />
                Connect
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

export default function Alumni() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({});
  const [alumni, setAlumni] = useState([]);
  const [connections, setConnections] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [invitations, setInvitations] = useState([]);

  const [search, setSearch] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [selected, setSelected] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  const role = String(profile.role || "").toLowerCase();

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      api("/api/auth/me"),
      api("/api/alumni"),
      api("/api/connections/my-network"),
      api("/api/connections/sent"),
      api("/api/connections/requests"),
    ]);

    const [
      me,
      alumniResult,
      networkResult,
      sentResult,
      invitationResult,
    ] = results;

    if (me.status === "fulfilled") {
      const data = me.value;
      setProfile(
        data.user || data.data?.user || data.data || {}
      );
    }

    if (alumniResult.status === "fulfilled") {
      setAlumni(
        extractArray(alumniResult.value, ["alumni", "users"])
      );
    }

    if (networkResult.status === "fulfilled") {
      setConnections(
        extractArray(networkResult.value, [
          "connections",
          "network",
        ])
      );
    }

    if (sentResult.status === "fulfilled") {
      setSentRequests(
        extractArray(sentResult.value, ["requests", "sent"])
      );
    }

    if (invitationResult.status === "fulfilled") {
      setInvitations(
        extractArray(invitationResult.value, [
          "requests",
          "invitations",
        ])
      );
    }

    const errors = results
      .slice(0, 4)
      .filter((result) => result.status === "rejected")
      .map((result) => result.reason.message);

    if (errors.length) {
      setError(errors.join(" | "));
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const connectedIds = useMemo(() => {
    const myId = getId(profile);

    return new Set(
      connections
        .map((item) => {
          if (item.user || item.person) {
            return getId(item.user || item.person);
          }

          return getId(item.sender) === myId
            ? getId(item.receiver)
            : getId(item.sender);
        })
        .filter(Boolean)
    );
  }, [connections, profile]);

  const statusMap = useMemo(() => {
    const map = new Map();

    sentRequests.forEach((item) => {
      const receiverId = getId(item.receiver);

      if (receiverId) {
        map.set(receiverId, item.status || "pending");
      }
    });

    return map;
  }, [sentRequests]);

  const branches = useMemo(() => {
    return [
      ...new Set(alumni.map(getBranch).filter(Boolean)),
    ].sort((a, b) => a.localeCompare(b));
  }, [alumni]);

  const filteredAlumni = useMemo(() => {
    const term = search.trim().toLowerCase();

    const results = alumni.filter((person) => {
      const matchesSearch = [
        person.name,
        person.fullName,
        person.department,
        person.branch,
        person.batchYear,
        person.batch,
        person.company,
        person.currentCompany,
        person.jobRole,
        person.designation,
        person.headline,
        person.location,
        ...(Array.isArray(person.skills) ? person.skills : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(term);

      const matchesBranch =
        branchFilter === "all" ||
        getBranch(person) === branchFilter;

      return matchesSearch && matchesBranch;
    });

    return results.sort((a, b) => {
      if (sortBy === "name") {
        return getName(a).localeCompare(getName(b));
      }

      if (sortBy === "oldest") {
        return (
          new Date(a.createdAt || 0).getTime() -
          new Date(b.createdAt || 0).getTime()
        );
      }

      return (
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
      );
    });
  }, [alumni, search, branchFilter, sortBy]);

  const pendingInvitations = invitations.filter(
    (item) => !item.status || item.status === "pending"
  );

  async function openProfile(person) {
    setSelected(person);
    setProfileError("");
    setProfileLoading(true);

    try {
      const data = await api(
        `/api/alumni/${encodeURIComponent(getId(person))}`
      );

      setSelected(
        data.alumni || data.data?.alumni || person
      );
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setProfileLoading(false);
    }
  }

  async function connect(person) {
    const id = getId(person);
    if (!id || busyId) return;

    setBusyId(id);
    setNotice("");

    try {
      const result = await api(
        `/api/connections/${encodeURIComponent(id)}`,
        {
          method: "POST",
          body: JSON.stringify({
            message:
              "Hello, I would like to connect with you.",
          }),
        }
      );

      setSentRequests((previous) => [
        ...previous,
        {
          _id: `local-${id}`,
          receiver: person,
          status: "pending",
        },
      ]);

      setNotice(
        result.message || "Connection request sent."
      );

      try {
        const latest = await api("/api/connections/sent");

        setSentRequests(
          extractArray(latest, ["requests", "sent"])
        );
      } catch {
        // Keep local pending status.
      }
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusyId("");
    }
  }

  async function respond(request, action) {
    const id = getId(request);
    if (!id || busyId) return;

    setBusyId(id);
    setNotice("");

    try {
      await api(
        `/api/connections/${encodeURIComponent(id)}/${action}`,
        { method: "PATCH" }
      );

      setInvitations((previous) =>
        previous.filter((item) => getId(item) !== id)
      );

      setNotice(
        action === "accept"
          ? "Connection accepted."
          : "Invitation rejected."
      );

      if (action === "accept") {
        const data = await api(
          "/api/connections/my-network"
        );

        setConnections(
          extractArray(data, ["connections", "network"])
        );
      }
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#f6f8fc] text-slate-900">
      {/* HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white">
        <div className="flex min-h-[76px] w-full items-center justify-between gap-4 px-4 sm:px-7 lg:px-10">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex shrink-0 cursor-pointer items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white">
              <GraduationCap size={23} />
            </div>

            <span className="hidden whitespace-nowrap text-lg font-extrabold tracking-tight text-slate-900 sm:block">
              NextGen{" "}
              <span className="text-blue-600">
                Meetup
              </span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/my-network")}
              className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <UsersRound size={17} />
              <span className="hidden sm:inline">
                My Network
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <ArrowLeft size={17} />
              Dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="w-full px-4 pb-14 pt-6 sm:px-7 lg:px-10 xl:px-12">
        {notice && (
          <div
            role="status"
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700"
          >
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss"
              className="cursor-pointer"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* INVITATIONS */}
        {role === "alumni" && pendingInvitations.length > 0 && (
          <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold">
                Connection Invitations
              </h2>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                {pendingInvitations.length} pending
              </span>
            </div>

            {pendingInvitations.map((item) => (
              <div
                key={getId(item)}
                className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-4"
              >
                <Avatar person={item.sender || {}} />

                <div className="min-w-0 flex-1">
                  <h3 className="font-bold">
                    {getName(item.sender)}
                  </h3>

                  {item.message && (
                    <p className="mt-1 text-xs text-slate-500">
                      {item.message}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => respond(item, "reject")}
                  className="cursor-pointer rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-50"
                >
                  Reject
                </button>

                <button
                  type="button"
                  disabled={Boolean(busyId)}
                  onClick={() => respond(item, "accept")}
                  className="cursor-pointer rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  Accept
                </button>
              </div>
            ))}
          </section>
        )}

        {/* SEARCH AND FILTERS */}
        <section className="mb-7 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

            {/* FIXED SEARCH BAR */}
            <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <Search
                size={19}
                className="pointer-events-none shrink-0 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search alumni..."
                aria-label="Search alumni"
                style={{
                  padding: 0,
                  margin: 0,
                  border: "none",
                  outline: "none",
                  boxShadow: "none",
                  background: "transparent",
                  width: "100%",
                  minWidth: 0,
                }}
                className="block h-full flex-1 text-sm text-slate-800 placeholder:text-slate-400"
              />
            </div>

            {/* BRANCH FILTER */}
            <div className="relative w-full lg:w-[220px] lg:shrink-0">
              <select
                value={branchFilter}
                onChange={(event) =>
                  setBranchFilter(event.target.value)
                }
                aria-label="Filter by branch"
                className="block h-12 w-full cursor-pointer appearance-none truncate rounded-xl border border-slate-200 bg-white pl-4 pr-10 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="all">All Branches</option>

                {branches.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* SORT */}
            <div className="relative w-full lg:w-[180px] lg:shrink-0">
              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value)
                }
                aria-label="Sort alumni"
                className="block h-12 w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pl-4 pr-10 text-sm text-slate-700 outline-none focus:border-blue-500"
              >
                <option value="newest">Recently Joined</option>
                <option value="oldest">Oldest First</option>
                <option value="name">Name A–Z</option>
              </select>

              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            {/* REFRESH */}
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              aria-label="Refresh"
              className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </section>

        {/* RESULTS */}
        <div className="mb-5">
          <h2 className="text-xl font-bold text-slate-900">
            People
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {loading
              ? "Loading profiles..."
              : `${filteredAlumni.length} ${
                  filteredAlumni.length === 1
                    ? "profile"
                    : "profiles"
                } found`}
          </p>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="h-[315px] animate-pulse rounded-2xl border border-slate-200 bg-white"
              >
                <div className="h-20 rounded-t-2xl bg-slate-100" />
                <div className="space-y-4 p-5">
                  <div className="h-12 w-12 rounded-xl bg-slate-100" />
                  <div className="h-4 w-2/3 rounded bg-slate-100" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                  <div className="h-10 rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAlumni.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-5 text-center">
            <Search size={32} className="text-slate-400" />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              No profiles found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Try another search or branch.
            </p>
          </div>
        ) : (
          <div className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {filteredAlumni.map((person) => {
              const id = getId(person);

              return (
                <ProfileCard
                  key={id}
                  person={person}
                  connected={connectedIds.has(id)}
                  status={statusMap.get(id)}
                  busy={busyId === id}
                  onView={() => openProfile(person)}
                  onConnect={() => connect(person)}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* PROFILE MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-title"
            className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between">
              <Avatar person={selected} size="lg" />

              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X size={19} />
              </button>
            </div>

            <h2
              id="profile-title"
              className="mt-5 text-2xl font-bold text-slate-900"
            >
              {getName(selected)}
            </h2>

            <p className="mt-1 text-sm font-semibold text-blue-600">
              Alumni
            </p>

            {(selected.jobRole || selected.headline) && (
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {selected.jobRole || selected.headline}
              </p>
            )}

            {selected.company && (
              <p className="mt-1 text-sm text-slate-500">
                {selected.company}
              </p>
            )}

            <div className="mt-6 space-y-4 border-y border-slate-100 py-5">
              {getBranch(selected) && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <GraduationCap size={18} />
                  {getBranch(selected)}
                </div>
              )}

              {getBatch(selected) && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <CalendarDays size={18} />
                  Batch {getBatch(selected)}
                </div>
              )}

              {selected.location && (
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <MapPin size={18} />
                  {selected.location}
                </div>
              )}
            </div>

            {selected.about && (
              <div className="mt-5">
                <h3 className="font-bold text-slate-900">
                  About
                </h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {selected.about}
                </p>
              </div>
            )}

            {profileLoading && (
              <p className="mt-4 text-sm text-slate-500">
                Loading profile...
              </p>
            )}

            {profileError && (
              <p role="alert" className="mt-4 text-sm text-red-600">
                {profileError}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                const person = selected;
                setSelected(null);
                connect(person);
              }}
              disabled={
                busyId === getId(selected) ||
                connectedIds.has(getId(selected)) ||
                ["pending", "accepted", "rejected"].includes(
                  statusMap.get(getId(selected))
                )
              }
              className="mt-7 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
            >
              {connectedIds.has(getId(selected)) ||
              statusMap.get(getId(selected)) === "accepted" ? (
                <>
                  <Check size={17} />
                  Connected
                </>
              ) : statusMap.get(getId(selected)) === "pending" ? (
                "Request Sent"
              ) : statusMap.get(getId(selected)) === "rejected" ? (
                "Rejected"
              ) : (
                <>
                  <UserRoundPlus size={17} />
                  Connect
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
