
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  House,
  Newspaper,
  Users,
  UserRoundPlus,
  MessageCircle,
  BriefcaseBusiness,
  FolderKanban,
  Trophy,
  Megaphone,
  CalendarDays,
  FileText,
  Bookmark,
  Settings,
  CircleHelp,
  Bell,
  LogOut,
  Menu,
  X,
  ChevronRight,
  GraduationCap,
} from "lucide-react";

// =====================================
// API CONFIGURATION
// =====================================

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

// =====================================
// SIDEBAR ITEMS
// =====================================

const SIDEBAR_ITEMS = [
  {
    id: "overview",
    label: "Overview",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    id: "profile",
    label: "My Profile",
    path: "/profile",
    icon: UserRound,
  },
  {
    id: "college",
    label: "My College",
    path: "/college",
    icon: House,
  },
  {
    id: "feed",
    label: "Community Feed",
    path: "/feed",
    icon: Newspaper,
  },
  {
    id: "alumni",
    label: "Alumni Directory",
    path: "/alumni",
    icon: Users,
  },
  {
    id: "network",
    label: "My Network",
    path: "/my-network",
    icon: UserRoundPlus,
  },
  {
    id: "messages",
    label: "Messages",
    path: "/chat",
    icon: MessageCircle,
  },
  {
    id: "jobs",
    label: "Jobs & Internships",
    path: "/jobs",
    icon: BriefcaseBusiness,
  },
  {
    id: "projects",
    label: "Projects",
    path: "/projects",
    icon: FolderKanban,
  },
  {
    id: "achievements",
    label: "Achievements",
    path: "/achievements",
    icon: Trophy,
  },
  {
    id: "buzz",
    label: "Campus Buzz",
    path: "/campus-buzz",
    icon: Megaphone,
  },
  {
    id: "events",
    label: "Events & Meetups",
    path: "/events",
    icon: CalendarDays,
  },
  {
    id: "announcements",
    label: "Announcements",
    path: "/announcements",
    icon: Megaphone,
  },
  {
    id: "cv",
    label: "CV Generator",
    path: "/cv-generator",
    icon: FileText,
  },

  // UPDATED: SAVED ITEMS
  {
    id: "saved",
    label: "Saved Items",
    path: "/saved-items",
    icon: Bookmark,
  },

  // UPDATED: SETTINGS
  {
    id: "settings",
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },

  // UPDATED: HELP & SUPPORT
  {
    id: "help",
    label: "Help & Support",
    path: "/help-support",
    icon: CircleHelp,
  },
];

// =====================================
// QUICK ACCESS - ORIGINAL 8 CARDS
// =====================================

const QUICK_LINKS = [
  {
    title: "Messages",
    description: "Chat with your connections",
    icon: MessageCircle,
    path: "/chat",
  },
  {
    title: "My Network",
    description: "Manage your connections",
    icon: UserRoundPlus,
    path: "/my-network",
  },
  {
    title: "Jobs & Internships",
    description: "Explore career opportunities",
    icon: BriefcaseBusiness,
    path: "/jobs",
  },
  {
    title: "Projects",
    description: "Explore and showcase projects",
    icon: FolderKanban,
    path: "/projects",
  },
  {
    title: "Alumni Directory",
    description: "Find alumni from your college",
    icon: Users,
    path: "/alumni",
  },
  {
    title: "Community Feed",
    description: "See community updates",
    icon: Newspaper,
    path: "/feed",
  },
  {
    title: "My Profile",
    description: "Manage your profile",
    icon: UserRound,
    path: "/profile",
  },
  {
    title: "My College",
    description: "Explore your college",
    icon: GraduationCap,
    path: "/college",
  },
];

// =====================================
// HELPER
// =====================================

function getValue(object, keys, fallback = "") {
  for (const key of keys) {
    const value = key
      .split(".")
      .reduce((current, part) => current?.[part], object);

    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      return value;
    }
  }

  return fallback;
}

// =====================================
// AVATAR
// =====================================

function Avatar({ name, src, size = "md" }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [src]);

  const initials = String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const sizeClass =
    size === "sm" ? "h-9 w-9" : "h-11 w-11";

  if (src && !imageError) {
    return (
      <img
        src={src}
        alt={name || "Profile"}
        onError={() => setImageError(true)}
        className={`${sizeClass} shrink-0 rounded-xl object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center rounded-xl bg-blue-100 text-sm font-bold text-blue-700`}
    >
      {initials}
    </div>
  );
}

// =====================================
// STATISTICS CARD
// =====================================

function StatCard({
  icon: Icon,
  label,
  value,
  onClick,
  color,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-5 text-left shadow-sm transition hover:border-blue-200 hover:shadow-md"
    >
      <div
        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        <Icon size={23} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-[26px] font-extrabold text-slate-900">
          {value}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          {label}
        </p>
      </div>

      <ChevronRight
        size={17}
        className="text-slate-300"
      />
    </button>
  );
}

// =====================================
// QUICK ACCESS CARD
// =====================================

function QuickCard({
  icon: Icon,
  title,
  description,
  onClick,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-5 text-left shadow-sm transition hover:border-blue-200 hover:shadow-md"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={22} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] font-bold text-[#0b2347]">
          {title}
        </h3>

        <p className="mt-1 text-[13px] text-slate-500">
          {description}
        </p>
      </div>

      <ChevronRight
        size={18}
        className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600"
      />
    </button>
  );
}

// =====================================
// MAIN DASHBOARD
// =====================================

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [dashboard, setDashboard] = useState({});
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const [search, setSearch] = useState("");
  const [panel, setPanel] = useState("");

  // =====================================
  // LOAD DASHBOARD DATA
  // =====================================

  useEffect(() => {
    let active = true;

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    async function loadData() {
      const [dashboardResult, userResult] =
        await Promise.allSettled([
          axios.get(`${API_BASE}/api/dashboard`, {
            headers,
          }),
          axios.get(`${API_BASE}/api/auth/me`, {
            headers,
          }),
        ]);

      if (!active) return;

      if (dashboardResult.status === "fulfilled") {
        const response = dashboardResult.value.data;

        setDashboard(
          response?.data || response || {}
        );
      } else {
        setError(
          dashboardResult.reason?.response?.data
            ?.message ||
            "Unable to load dashboard."
        );
      }

      if (userResult.status === "fulfilled") {
        const response = userResult.value.data;

        setUser(
          response?.user ||
            response?.data?.user ||
            response?.data ||
            response ||
            {}
        );
      }

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, [navigate]);

  // =====================================
  // USER DETAILS
  // =====================================

  const currentUser =
    dashboard.user &&
    typeof dashboard.user === "object" &&
    Object.keys(dashboard.user).length
      ? dashboard.user
      : user;

  const name = getValue(
    currentUser,
    [
      "name",
      "fullName",
      "username",
      "profile.name",
    ],
    "Member"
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

  const stats = dashboard.stats || {};

  // =====================================
  // SEARCH PAGES
  // =====================================

  const matches = search.trim()
    ? SIDEBAR_ITEMS.filter((item) =>
        item.label
          .toLowerCase()
          .includes(
            search.trim().toLowerCase()
          )
      )
    : [];

  // =====================================
  // NAVIGATION
  // =====================================

  function go(path) {
    setSearch("");
    setPanel("");
    setSidebarOpen(false);
    setNotice("");

    navigate(path);
  }

  function openItem(item) {
    if (item.path) {
      go(item.path);
      return;
    }

    setSearch("");
    setPanel("");
    setSidebarOpen(false);

    setNotice(
      `${item.label} module coming soon.`
    );
  }

  function logout() {
    localStorage.removeItem("token");

    navigate("/login", {
      replace: true,
    });
  }

  // =====================================
  // JSX
  // =====================================

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-[#f6f8fc] text-slate-900 lg:grid-cols-[276px_minmax(0,1fr)]">

      {/* MOBILE OVERLAY */}

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() =>
            setSidebarOpen(false)
          }
          className="fixed inset-0 z-40 cursor-pointer bg-slate-950/60 lg:hidden"
        />
      )}

      {/* =====================================
          SIDEBAR
      ===================================== */}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[276px] flex-col overflow-hidden bg-[#0b2347] text-white shadow-xl transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:w-full lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full"
        }`}
      >

        {/* BRAND */}

        <div className="flex h-[88px] shrink-0 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600">
            <GraduationCap size={25} />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-extrabold">
              NextGen{" "}
              <span className="text-blue-300">
                Meetup
              </span>
            </h2>

            <p className="mt-1 text-[10px] tracking-wide text-blue-200">
              CONNECT · LEARN · GROW
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setSidebarOpen(false)
            }
            aria-label="Close sidebar"
            className="cursor-pointer lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* SIDEBAR NAVIGATION */}

        <nav className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5">
          <div className="space-y-2">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;

              const active =
                location.pathname === item.path;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    openItem(item)
                  }
                  className={`group flex min-h-[46px] w-full cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3.5 text-left text-[13px] font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon
                    size={19}
                    className="shrink-0"
                  />

                  <span className="min-w-0 flex-1 truncate">
                    {item.label}
                  </span>

                  {active && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* =====================================
            SIDEBAR PROFILE
        ===================================== */}

        <div className="shrink-0 border-t border-white/15 bg-[#0a2042] px-4 pb-5 pt-4">

          {/* PROFILE BUTTON */}

          <button
            type="button"
            onClick={() => go("/profile")}
            className="flex min-h-[72px] w-full cursor-pointer items-center gap-3.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-left transition hover:bg-white/10"
          >
            <Avatar
              name={name}
              src={profileImage}
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {name}
              </p>

              <p className="mt-1 truncate text-[11px] capitalize leading-5 text-blue-200">
                {role} · NextGen Meetup
              </p>
            </div>
          </button>

          {/* LOGOUT BUTTON */}

          <button
            type="button"
            onClick={logout}
            className="mt-3.5 flex min-h-[48px] w-full cursor-pointer items-center gap-3.5 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-blue-100 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut
              size={18}
              className="shrink-0"
            />

            Log out
          </button>
        </div>
      </aside>

      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <div className="min-w-0 w-full">

        {/* HEADER */}

        <header className="sticky top-0 z-30 flex h-[76px] w-full min-w-0 items-center gap-3 border-b border-slate-200 bg-white px-4 shadow-sm sm:gap-5 sm:px-7">

          {/* MOBILE MENU */}

          <button
            type="button"
            aria-label="Open menu"
            onClick={() =>
              setSidebarOpen(true)
            }
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 lg:hidden"
          >
            <Menu size={20} />
          </button>

          {/* SEARCH */}

          <div className="relative min-w-0 flex-1">
            <div className="relative w-full max-w-[470px]">
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(
                    event.target.value
                  );
                  setPanel("");
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    matches.length
                  ) {
                    openItem(matches[0]);
                  }

                  if (
                    event.key === "Escape"
                  ) {
                    setSearch("");
                  }
                }}
                placeholder="Search NextGen Meetup..."
                aria-label="Search pages"
                autoComplete="off"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              {/* SEARCH RESULTS */}

              {search.trim() && (
                <div className="absolute left-0 right-0 top-[52px] z-50 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
                  {matches.length ? (
                    matches.map((item) => {
                      const Icon = item.icon;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            openItem(item)
                          }
                          className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm hover:bg-blue-50"
                        >
                          <Icon size={18} />
                          {item.label}
                        </button>
                      );
                    })
                  ) : (
                    <p className="px-4 py-3 text-sm text-slate-500">
                      No matching pages.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* =====================================
              HEADER ACTIONS
          ===================================== */}

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">

            {/* NOTIFICATIONS */}

            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() =>
                  setPanel(
                    panel === "notifications"
                      ? ""
                      : "notifications"
                  )
                }
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 hover:bg-blue-50 hover:text-blue-700"
              >
                <Bell size={20} />
              </button>

              {panel === "notifications" && (
                <div className="absolute right-0 top-12 z-50 w-60 rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
                  <p className="text-sm font-bold">
                    Notifications
                  </p>

                  <p className="mt-2 text-xs text-slate-500">
                    No notifications to display.
                  </p>
                </div>
              )}
            </div>

            {/* MESSAGES */}

            <button
              type="button"
              aria-label="Messages"
              onClick={() => go("/chat")}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-slate-600 hover:bg-blue-50 hover:text-blue-700"
            >
              <MessageCircle size={20} />
            </button>

            <div className="mx-1 hidden h-8 w-px bg-slate-200 sm:block" />

            {/* ACCOUNT MENU */}

            <div className="relative">
              <button
                type="button"
                onClick={() =>
                  setPanel(
                    panel === "account"
                      ? ""
                      : "account"
                  )
                }
                className="flex cursor-pointer items-center gap-2 rounded-xl p-1 hover:bg-slate-50 sm:gap-3"
              >
                <Avatar
                  name={name}
                  src={profileImage}
                />

                <div className="hidden max-w-[140px] text-left md:block">
                  <p className="truncate text-sm font-bold">
                    {name}
                  </p>

                  <p className="truncate text-xs capitalize text-slate-500">
                    {role}
                  </p>
                </div>
              </button>

              {panel === "account" && (
                <div className="absolute right-0 top-14 z-50 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-2 shadow-xl">

                  <button
                    type="button"
                    onClick={() =>
                      go("/profile")
                    }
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
        </header>

        {/* =====================================
            DASHBOARD BODY
        ===================================== */}

        <main className="w-full min-w-0 px-4 pb-12 pt-7 sm:px-7 lg:px-9">

          {/* NOTICE */}

          {notice && (
            <div
              role="status"
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
            >
              <span>{notice}</span>

              <button
                type="button"
                onClick={() =>
                  setNotice("")
                }
                aria-label="Dismiss notice"
                className="cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* ERROR */}

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* =====================================
              WELCOME
          ===================================== */}

          <section className="relative mb-6 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-white via-blue-50 to-blue-100 p-6 sm:p-8">
            <div className="relative z-10">
              <p className="text-sm font-medium text-slate-600">
                Good to see you again,
              </p>

              <h1 className="mt-2 break-words text-3xl font-extrabold tracking-tight text-[#0b2347] sm:text-4xl">
                {name} 👋
              </h1>

              <p className="mt-3 text-sm text-slate-600">
                Welcome to NextGen Meetup.
              </p>
            </div>

            <GraduationCap
              size={120}
              className="pointer-events-none absolute -bottom-6 right-8 hidden text-blue-200/50 sm:block"
            />
          </section>

          {/* =====================================
              BRAND BANNER
          ===================================== */}

          <section className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-r from-[#0a3286] via-[#1455c2] to-[#2388eb] shadow-lg shadow-blue-900/10">
            <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[42px] border-white/10" />

            <div className="pointer-events-none absolute -bottom-32 right-36 h-64 w-64 rounded-full bg-white/10" />

            <div className="relative z-10 flex min-h-[260px] items-center justify-center px-6 py-10 text-center">
              <div>
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                  <GraduationCap
                    size={34}
                    className="text-white"
                  />
                </div>

                <h2 className="break-words text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[54px]">
                  NextGen Meetup
                </h2>
              </div>
            </div>
          </section>

          {/* =====================================
              STATISTICS
          ===================================== */}

          <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              icon={Users}
              value={
                loading
                  ? "…"
                  : stats.connections ?? "—"
              }
              label="My Connections"
              color="bg-sky-50 text-blue-600"
              onClick={() =>
                go("/my-network")
              }
            />

            <StatCard
              icon={GraduationCap}
              value={
                loading
                  ? "…"
                  : stats.alumni ?? "—"
              }
              label="Alumni Network"
              color="bg-violet-50 text-violet-600"
              onClick={() =>
                go("/alumni")
              }
            />

            <StatCard
              icon={BriefcaseBusiness}
              value={
                loading
                  ? "…"
                  : stats.opportunities ?? "—"
              }
              label="Opportunities"
              color="bg-amber-50 text-amber-600"
              onClick={() =>
                go("/jobs")
              }
            />
          </section>

          {/* =====================================
              QUICK ACCESS - 8 CARDS
          ===================================== */}

          <section className="mt-10">
            <div className="mb-5">
              <h2 className="text-2xl font-extrabold text-[#0b2347]">
                Quick Access
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Explore NextGen Meetup features.
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {QUICK_LINKS.map((item) => (
                <QuickCard
                  key={item.path}
                  icon={item.icon}
                  title={item.title}
                  description={
                    item.description
                  }
                  onClick={() =>
                    go(item.path)
                  }
                />
              ))}
            </div>
          </section>

          {/* FOOTER */}

          <footer className="mt-10 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
            © NextGen Meetup · Connect · Learn · Grow
          </footer>
        </main>
      </div>
    </div>
  );
}
