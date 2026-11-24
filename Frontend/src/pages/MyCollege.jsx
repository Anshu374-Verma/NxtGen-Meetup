
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

const ICONS = {
  home: (
    <>
      <path d="m3 10 9-7 9 7v10H3V10Z" />
      <path d="M9 20v-7h6v7" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3 20v-2a6 6 0 0 1 12 0v2" />
      <path d="M17 5a3 3 0 0 1 0 6M18 15a5 5 0 0 1 3 5" />
    </>
  ),
  alumni: (
    <>
      <path d="m2 9 10-5 10 5-10 5L2 9Z" />
      <path d="M7 12v5c3 3 7 3 10 0v-5M22 9v7" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </>
  ),
  megaphone: <path d="m3 11 15-7v16L3 13zM7 14l2 6" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2 2 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5Z" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="M18 6 6 18M6 6l12 12" />,
  message: (
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a8.5 8.5 0 1 1 16.1-4Z" />
  ),
};

function Icon({ name, size = 20, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

function getValue(object, keys, fallback = "") {
  for (const key of keys) {
    const value = key
      .split(".")
      .reduce((obj, part) => obj?.[part], object);

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return fallback;
}

function getArray(object, keys) {
  for (const key of keys) {
    const value = key
      .split(".")
      .reduce((obj, part) => obj?.[part], object);

    if (Array.isArray(value)) return value;
  }

  return [];
}

function Avatar({ name, src }) {
  const initials =
    String(name || "U")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  return src ? (
    <img
      src={src}
      alt={name}
      className="h-10 w-10 shrink-0 rounded-xl object-cover"
    />
  ) : (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-xs font-bold text-blue-700">
      {initials}
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  count,
  onClick,
  color = "bg-blue-50 text-blue-700",
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex min-h-[125px] w-full cursor-pointer items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
    >
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${color}`}
      >
        <Icon name={icon} size={25} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold text-slate-900">
            {title}
          </h3>

          {count !== undefined && count !== null && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
              {count}
            </span>
          )}
        </div>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <Icon
        name="arrow"
        size={18}
        className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
      />
    </button>
  );
}

export default function MyCollege() {
  const navigate = useNavigate();

  const [user, setUser] = useState({});
  const [dashboard, setDashboard] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [profileMenu, setProfileMenu] = useState(false);
  const [notificationMenu, setNotificationMenu] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      const token = localStorage
        .getItem("token")
        ?.replace(/^Bearer\s+/i, "");

      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [meResult, dashboardResult] =
        await Promise.allSettled([
          api.get("/auth/me", { headers }),
          api.get("/dashboard", { headers }),
        ]);

      if (!mounted) return;

      if (meResult.status === "fulfilled") {
        const data = meResult.value.data;

        setUser(
          data?.user ||
            data?.data?.user ||
            data?.data ||
            data ||
            {}
        );
      }

      if (dashboardResult.status === "fulfilled") {
        const data = dashboardResult.value.data;

        setDashboard(data?.data || data || {});
      }

      if (
        meResult.status === "rejected" &&
        dashboardResult.status === "rejected"
      ) {
        setError("College information load nahi ho paayi.");
      }

      setLoading(false);
    }

    load();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(""), 2500);

    return () => clearTimeout(timer);
  }, [toast]);

  const currentUser = useMemo(() => {
    if (
      dashboard.user &&
      typeof dashboard.user === "object" &&
      Object.keys(dashboard.user).length > 0
    ) {
      return dashboard.user;
    }

    return user;
  }, [dashboard.user, user]);

  const academic =
    currentUser.academicIdentity ||
    user.academicIdentity ||
    dashboard.academicIdentity ||
    {};

  const name = getValue(
    currentUser,
    ["name", "fullName", "username", "profile.name"],
    "Student"
  );

  const college = getValue(
    currentUser,
    [
      "college",
      "collegeName",
      "profile.college",
      "academicIdentity.college",
    ],
    getValue(
      academic,
      ["college", "collegeName"],
      "Samrat Ashok Rajkiya Engineering College, Mirzapur"
    )
  );

  const location = getValue(
    currentUser,
    [
      "location",
      "city",
      "collegeLocation",
      "academicIdentity.location",
    ],
    "Mirzapur, Uttar Pradesh"
  );

  const role = getValue(
    currentUser,
    ["role"],
    "Student"
  );

  const profileImage = getValue(
    currentUser,
    [
      "profileImage",
      "avatar",
      "photo",
      "profile.photo",
    ]
  );

  const alumni = getArray(dashboard, [
    "alumni",
    "alumniList",
    "featuredAlumni",
  ]);

  const announcements = getArray(dashboard, [
    "announcements",
    "notices",
  ]);

  const events = getArray(dashboard, [
    "events",
    "upcomingEvents",
  ]);

  const stats = dashboard.stats || {};

  const filteredAlumni = alumni.filter((person) => {
    if (!search.trim()) return true;

    const query = search.trim().toLowerCase();

    return [
      getValue(person, ["name", "fullName"]),
      getValue(person, ["company", "currentCompany"]),
      getValue(person, ["designation", "role"]),
    ]
      .join(" ")
      .toLowerCase()
      .includes(query);
  });

  async function connectAlumni(person) {
    const recipientId = person?._id || person?.id;

    if (!recipientId) {
      setToast("Alumni user ID available nahi hai.");
      return;
    }

    try {
      const token = localStorage
        .getItem("token")
        ?.replace(/^Bearer\s+/i, "");

      const response = await api.post(
        `/connections/request/${recipientId}`,
        { purpose: "College networking" },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setToast(
        response.data?.message ||
          "Connection request sent."
      );
    } catch (err) {
      setToast(
        err.response?.data?.message ||
          "Connection request send nahi ho paayi."
      );
    }
  }

  function openEvent(event) {
    if (event?.registrationUrl) {
      window.open(
        event.registrationUrl,
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      setToast("Registration link available nahi hai.");
    }
  }

  function logout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fc]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f6f8fc] text-slate-900">

      {/* FIXED RESPONSIVE HEADER */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-[76px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">

          {/* LEFT: BRAND */}
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2.5 rounded-xl bg-[#0b2347] px-3 text-white transition hover:bg-[#123967] sm:px-4"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500 text-lg">
              🎓
            </div>

            <span className="hidden whitespace-nowrap text-sm font-extrabold tracking-tight sm:inline">
              NextGen <span className="text-blue-300">Meetup</span>
            </span>
          </button>

          {/* CENTER: SEARCH */}
          <div className="flex min-w-0 flex-1 justify-center">
            <div className="relative w-full max-w-[440px]">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                <Icon name="search" size={19} />
              </span>

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search alumni..."
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-11 pr-3 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* RIGHT: ACTIONS */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">

            {/* NOTIFICATIONS */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotificationMenu(!notificationMenu);
                  setProfileMenu(false);
                }}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
              >
                <Icon name="bell" size={20} />
              </button>

              {notificationMenu && (
                <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                  <p className="text-sm font-bold text-slate-900">
                    Notifications
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    No notifications available.
                  </p>
                </div>
              )}
            </div>

            {/* MESSAGES */}
            <button
              type="button"
              aria-label="Messages"
              onClick={() => navigate("/chat")}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              <Icon name="message" size={20} />
            </button>

            <div className="hidden h-8 w-px bg-slate-200 sm:block" />

            {/* PROFILE */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenu(!profileMenu);
                  setNotificationMenu(false);
                }}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl p-1 transition hover:bg-slate-50"
              >
                <Avatar name={name} src={profileImage} />

                <div className="hidden max-w-[130px] text-left md:block">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {name}
                  </p>

                  <p className="truncate text-xs capitalize text-slate-500">
                    {role}
                  </p>
                </div>
              </button>

              {profileMenu && (
                <div className="absolute right-0 top-14 z-50 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
                  <button
                    type="button"
                    onClick={() => navigate("/profile")}
                    className="w-full cursor-pointer px-4 py-3 text-left text-sm hover:bg-blue-50"
                  >
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={logout}
                    className="w-full cursor-pointer px-4 py-3 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* COLLEGE COVER */}
        <section className="relative overflow-hidden rounded-3xl bg-[#0b2347]">
          <img
            src="/college-campus_for_MyCollege.jpg"
            alt={college}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

          <div className="relative flex min-h-[280px] flex-col justify-end p-6 sm:min-h-[350px] sm:p-9">
            <span className="mb-3 w-fit rounded-lg bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              My College
            </span>

            <h1 className="max-w-3xl break-words text-2xl font-extrabold leading-tight text-white sm:text-4xl">
              {college}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/90">
              <span className="flex items-center gap-1.5">
                <Icon name="pin" size={16} />
                {location}
              </span>

              <span className="rounded-full border border-white/25 px-3 py-1 text-xs font-semibold">
                AKTU Affiliated
              </span>
            </div>
          </div>
        </section>

        {/* EXPLORE COLLEGE */}
        <section className="mt-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[#10294d]">
              Explore College
            </h2>

            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-900"
            >
              <Icon name="edit" size={16} />
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FeatureCard
              icon="users"
              title="Community"
              description="Students and college members"
              count={stats.students}
              color="bg-blue-50 text-blue-700"
              onClick={() => navigate("/my-network")}
            />

            <FeatureCard
              icon="alumni"
              title="Alumni"
              description="Connect with graduates"
              count={stats.alumni}
              color="bg-violet-50 text-violet-700"
              onClick={() => navigate("/alumni")}
            />

            <FeatureCard
              icon="calendar"
              title="Events"
              description="College activities"
              count={events.length || undefined}
              color="bg-emerald-50 text-emerald-700"
              onClick={() => {
                if (events.length) {
                  document
                    .getElementById("college-events")
                    ?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setToast("No upcoming events.");
                }
              }}
            />

            <FeatureCard
              icon="megaphone"
              title="Announcements"
              description="College notices"
              count={announcements.length || undefined}
              color="bg-amber-50 text-amber-700"
              onClick={() => {
                if (announcements.length) {
                  document
                    .getElementById("college-announcements")
                    ?.scrollIntoView({ behavior: "smooth" });
                } else {
                  setToast("No announcements yet.");
                }
              }}
            />
          </div>
        </section>

        {/* ALUMNI */}
        {filteredAlumni.length > 0 && (
          <section className="mt-9">
            <h2 className="mb-4 text-lg font-bold text-[#10294d]">
              Alumni
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              {filteredAlumni.slice(0, 4).map((person, index) => {
                const personName = getValue(
                  person,
                  ["name", "fullName"],
                  "Alumni"
                );

                return (
                  <div
                    key={person?._id || person?.id || index}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <Avatar
                      name={personName}
                      src={getValue(person, [
                        "avatar",
                        "profileImage",
                        "photo",
                      ])}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {personName}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {getValue(person, [
                          "company",
                          "currentCompany",
                          "designation",
                        ])}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => connectAlumni(person)}
                      className="cursor-pointer rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Connect
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* EVENTS */}
        {events.length > 0 && (
          <section
            id="college-events"
            className="mt-9 scroll-mt-24"
          >
            <h2 className="mb-4 text-lg font-bold text-[#10294d]">
              Events
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              {events.slice(0, 4).map((event, index) => (
                <div
                  key={event?._id || event?.id || index}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">
                      {getValue(
                        event,
                        ["title", "name", "eventName"],
                        "Event"
                      )}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {getValue(event, ["venue", "location"], "")}
                    </p>
                  </div>

                  {event?.registrationUrl && (
                    <button
                      type="button"
                      onClick={() => openEvent(event)}
                      className="shrink-0 cursor-pointer rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white"
                    >
                      Register
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ANNOUNCEMENTS */}
        {announcements.length > 0 && (
          <section
            id="college-announcements"
            className="mt-9 scroll-mt-24"
          >
            <h2 className="mb-4 text-lg font-bold text-[#10294d]">
              Announcements
            </h2>

            <div className="grid gap-3 md:grid-cols-2">
              {announcements.slice(0, 4).map((item, index) => (
                <div
                  key={item?._id || item?.id || index}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <p className="text-sm font-bold">
                    {getValue(
                      item,
                      ["title", "headline", "name"],
                      "Notice"
                    )}
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs text-slate-500">
                    {getValue(
                      item,
                      ["description", "text", "content"],
                      ""
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 max-w-sm rounded-xl bg-[#0b2347] px-5 py-3 text-sm text-white shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
