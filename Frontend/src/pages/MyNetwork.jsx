
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  ArrowLeft,
  RefreshCw,
  Search,
  Users,
  UserPlus,
  Inbox,
  Send,
  Check,
  X,
  Building2,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

const BASE = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/$/, "");

async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  const response = await fetch(BASE + path, {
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
    throw Error(
      data.message ||
        `Request failed (${response.status})`
    );
  }

  return data;
}

const arr = (value, ...keys) => {
  for (const key of keys) {
    if (Array.isArray(value?.[key])) {
      return value[key];
    }
  }

  return Array.isArray(value?.data)
    ? value.data
    : Array.isArray(value)
    ? value
    : [];
};

const uid = (value) =>
  String(
    value?._id ||
      value?.id ||
      (typeof value === "string" ? value : "")
  );

const otherPerson = (connection, myId) => {
  if (
    connection.user ||
    connection.person ||
    connection.connectedUser
  ) {
    return (
      connection.user ||
      connection.person ||
      connection.connectedUser
    );
  }

  return uid(connection.sender) === myId
    ? connection.receiver || {}
    : connection.sender || {};
};

const css = `
.mn {
  --navy: #112c53;
  --blue: #2563eb;
  --muted: #718199;
  --line: #e3eaf4;
  min-height: 100vh;
  background: #f5f7fb;
  color: #1a2d4b;
  font: 14px Inter, ui-sans-serif, system-ui,
    -apple-system, "Segoe UI", sans-serif;
  padding: 0 clamp(16px, 2.6vw, 42px) 60px;
  width: 100%;
  box-sizing: border-box;
}
.mn * { box-sizing: border-box; }
.mn button, .mn input { font: inherit; }
.mn button { cursor: pointer; }
.mn button:disabled {
  opacity: .55;
  cursor: not-allowed;
}
.mn button:focus-visible,
.mn input:focus-visible {
  outline: 3px solid #bfdbfe;
  outline-offset: 2px;
}
.mn h1, .mn h2, .mn h3, .mn p {
  margin-top: 0;
}

/* FULL WIDTH HEADER */
.mn-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  background: white;
  border-bottom: 1px solid var(--line);
  padding: 16px clamp(16px, 2.6vw, 42px);
  box-shadow: 0 5px 18px #102f5508;
  margin-left: calc(-1 * clamp(16px, 2.6vw, 42px));
  margin-right: calc(-1 * clamp(16px, 2.6vw, 42px));
  margin-bottom: 20px;
}

.mn-brand {
  display: flex;
  align-items: center;
  gap: 13px;
}
.mn-logo {
  width: 46px;
  height: 46px;
  border-radius: 13px;
  background: linear-gradient(135deg, #123b80, #2563eb);
  color: white;
  display: grid;
  place-items: center;
}
.mn-brand-name {
  font-size: 20px;
  font-weight: 850;
  letter-spacing: -.5px;
}
.mn-sub {
  font-size: 12px;
  color: var(--muted);
  margin-top: 3px;
}
.mn-head-actions, .mn-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.mn-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 15px;
  background: white;
  border: 1px solid #dbe5f1;
  border-radius: 11px;
  color: #304461;
  font-weight: 750;
  white-space: nowrap;
  transition: background .15s;
}
.mn-btn:hover:not(:disabled) {
  background: #eff6ff;
}
.mn-btn.primary {
  background: #2563eb;
  color: white;
  border-color: #2563eb;
}
.mn-btn.primary:hover:not(:disabled) {
  background: #1d4ed8;
}
.mn-btn.danger { color: #c2413a; }

/* COMPACT HERO */
.mn-hero {
  background: linear-gradient(
    112deg, #102f61, #1853ac 68%, #287bd3
  );
  color: white;
  padding: 19px 25px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
  overflow: hidden;
  position: relative;
}
.mn-hero:after {
  content: "";
  width: 135px;
  height: 135px;
  border: 22px solid #ffffff12;
  border-radius: 50%;
  position: absolute;
  right: 9%;
  top: -85px;
  pointer-events: none;
}
.mn-eyebrow {
  color: #bdd8ff;
  letter-spacing: 2px;
  font-weight: 800;
  font-size: 10px;
  text-transform: uppercase;
}
.mn-hero h1 {
  font-size: 24px;
  letter-spacing: -.8px;
  margin: 5px 0;
}
.mn-hero p {
  color: #dce9ff;
  margin: 0;
  line-height: 1.6;
}
.mn-hero .mn-btn {
  position: relative;
  z-index: 1;
}

/* STATS */
.mn-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}
.mn-stat, .mn-panel {
  background: white;
  border: 1px solid var(--line);
  border-radius: 15px;
  box-shadow: 0 5px 18px #102f5508;
}
.mn-stat {
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}
.mn-stat-icon {
  width: 45px;
  height: 45px;
  border-radius: 12px;
  background: #edf4ff;
  color: #2563eb;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.mn-stat strong {
  display: block;
  font-size: 25px;
  line-height: 1.2;
  color: #173d79;
}
.mn-stat span {
  display: block;
  font-size: 12px;
  color: #74849b;
  margin-top: 5px;
}

/* TABS */
.mn-tabs {
  display: flex;
  gap: 5px;
  padding: 8px 12px;
  overflow-x: auto;
  margin-bottom: 18px;
}
.mn-tab {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  background: none;
  border: 0;
  border-bottom: 3px solid transparent;
  color: #718199;
  padding: 15px 18px;
  font-weight: 750;
  white-space: nowrap;
}
.mn-tab.active {
  border-bottom-color: #2563eb;
  color: #2563eb;
}
.mn-pill {
  border-radius: 30px;
  background: #eaf2ff;
  color: #2563eb;
  padding: 3px 8px;
  font-size: 11px;
}

/* CONTENT */
.mn-content {
  padding: 24px;
  min-height: 350px;
}
.mn-content-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 22px;
}
.mn-content h2 {
  font-size: 19px;
  margin: 0 0 6px;
  letter-spacing: -.4px;
}
.mn-content p {
  color: #718199;
  margin: 0;
  line-height: 1.6;
}
.mn-search {
  display: flex;
  align-items: center;
  gap: 9px;
  border: 1px solid #dbe5f1;
  border-radius: 11px;
  padding: 0 13px;
  min-width: min(100%, 290px);
  background: #fafcff;
  color: #718199;
}
.mn-search input {
  background: transparent;
  border: 0;
  outline: 0;
  width: 100%;
  padding: 12px 0;
  color: #1a2d4b;
}

/* ALUMNI CARDS */
.mn-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
}
.mn-person {
  border: 1px solid #e2eaf4;
  border-radius: 14px;
  overflow: hidden;
  background: white;
  min-width: 0;
  transition: box-shadow .15s, transform .15s;
}
.mn-person:hover {
  box-shadow: 0 8px 24px #1d3d6814;
  transform: translateY(-2px);
}
.mn-person-cover {
  height: 62px;
  background: linear-gradient(110deg, #dbeafe, #bdd9ff);
}
.mn-person-body {
  padding: 0 17px 18px;
}
.mn-avatar {
  height: 64px;
  width: 64px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: #2865e7;
  color: white;
  border: 4px solid white;
  font-size: 22px;
  font-weight: 850;
  flex-shrink: 0;
  overflow: hidden;
  box-shadow: 0 4px 15px #1d3d6820;
}
.mn-avatar img {
  height: 100%;
  width: 100%;
  object-fit: cover;
}
.mn-person .mn-avatar {
  margin-top: -32px;
  position: relative;
}
.mn-person h3 {
  font-size: 15px;
  margin: 12px 0 6px;
  overflow-wrap: anywhere;
}
.mn-person-detail {
  font-size: 12px;
  color: #718199;
  line-height: 1.6;
  min-height: 38px;
}
.mn-person-meta {
  font-size: 11px;
  color: #8492a6;
  display: flex;
  gap: 6px;
  align-items: center;
  min-height: 25px;
  margin: 9px 0 14px;
  overflow-wrap: anywhere;
}
.mn-person .mn-btn {
  width: 100%;
  padding: 10px;
}

/* CONNECTION LISTS */
.mn-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.mn-list-row {
  display: flex;
  align-items: center;
  gap: 15px;
  border: 1px solid #e5ebf3;
  border-radius: 13px;
  padding: 16px;
  min-width: 0;
}
.mn-list-text {
  min-width: 0;
  flex: 1;
}
.mn-list-text h3 {
  font-size: 15px;
  margin: 0 0 6px;
  overflow-wrap: anywhere;
}
.mn-list-text p {
  font-size: 12px;
  overflow-wrap: anywhere;
}
.mn-status {
  border-radius: 30px;
  background: #ecfdf5;
  color: #047857;
  padding: 7px 11px;
  font-size: 11px;
  font-weight: 750;
  white-space: nowrap;
}
.mn-status.pending {
  background: #fffbeb;
  color: #b45309;
}
.mn-status.rejected {
  background: #fff1f2;
  color: #be123c;
}

/* EMPTY STATES */
.mn-empty {
  text-align: center;
  padding: 50px 20px;
  border: 1px dashed #d7e3f2;
  border-radius: 14px;
  background: #fafcff;
}
.mn-empty-icon {
  height: 62px;
  width: 62px;
  margin: 0 auto 15px;
  display: grid;
  place-items: center;
  border-radius: 17px;
  background: #eaf2ff;
  color: #2563eb;
}
.mn-empty h3 {
  font-size: 17px;
  margin: 0 0 9px;
}
.mn-empty p {
  margin: 0 auto 18px;
  max-width: 400px;
}
.mn-alert {
  display: flex;
  gap: 9px;
  align-items: flex-start;
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #1d4ed8;
  padding: 13px 16px;
  border-radius: 12px;
  margin-bottom: 15px;
  line-height: 1.6;
}
.mn-alert.error {
  background: #fff1f2;
  border-color: #fecdd3;
  color: #9f1239;
}

@media (max-width: 1080px) {
  .mn-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .mn-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .mn {
    padding: 0 12px 42px;
  }
  .mn-head {
    margin-left: -12px;
    margin-right: -12px;
    padding: 14px 12px;
  }
  .mn-brand-name { font-size: 18px; }
  .mn-head-actions { width: 100%; }
  .mn-head-actions .mn-btn {
    flex: 1;
    padding: 10px 7px;
    font-size: 12px;
  }
  .mn-hero {
    padding: 18px;
    flex-wrap: wrap;
  }
  .mn-hero h1 { font-size: 21px; }
  .mn-stats { gap: 9px; }
  .mn-stat {
    padding: 13px;
    gap: 9px;
  }
  .mn-stat-icon {
    height: 37px;
    width: 37px;
  }
  .mn-stat strong { font-size: 21px; }
  .mn-stat span { font-size: 10px; }
  .mn-tabs { padding: 4px 8px; }
  .mn-tab {
    padding: 13px 12px;
    font-size: 12px;
  }
  .mn-content { padding: 16px; }
  .mn-grid { grid-template-columns: 1fr; }
  .mn-search { width: 100%; }
  .mn-list-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .mn-list-row .mn-actions {
    width: 100%;
  }
  .mn-list-row .mn-actions .mn-btn {
    flex: 1;
  }
}
`;

function Avatar({ person = {}, size = 55 }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [person?.profileImage]);

  const name = person?.name || "Member";

  return (
    <div
      className="mn-avatar"
      style={{ width: size, height: size }}
    >
      {person?.profileImage && !failed ? (
        <img
          src={person.profileImage}
          alt={name}
          onError={() => setFailed(true)}
        />
      ) : (
        name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((word) => word[0])
          .join("")
          .toUpperCase()
      )}
    </div>
  );
}

function Button({
  children,
  onClick,
  primary = false,
  disabled = false,
  danger = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`mn-btn${primary ? " primary" : ""}${
        danger ? " danger" : ""
      }`}
    >
      {children}
    </button>
  );
}

function Empty({
  title,
  description,
  action,
  onAction,
  icon: Icon = Users,
}) {
  return (
    <div className="mn-empty">
      <div className="mn-empty-icon">
        <Icon size={27} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>

      {action && (
        <Button primary onClick={onAction}>
          {action}
          <ChevronRight size={15} />
        </Button>
      )}
    </div>
  );
}

export default function MyNetwork() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("discover");
  const [search, setSearch] = useState("");
  const [profile, setProfile] = useState({});
  const [alumni, setAlumni] = useState([]);
  const [connections, setConnections] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const role = String(
    profile.role || ""
  ).toLowerCase();

  const myId = uid(profile);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    const [p, a, c, s] = await Promise.allSettled([
      request("/api/auth/me"),
      request("/api/alumni"),
      request("/api/connections/my-network"),
      request("/api/connections/sent"),
    ]);

    const errors = [];
    let currentRole = "";

    if (p.status === "fulfilled") {
      const user =
        p.value.user ||
        p.value.data?.user ||
        p.value.data ||
        {};

      setProfile(user);

      currentRole = String(
        user.role || ""
      ).toLowerCase();
    } else {
      errors.push(
        "Profile: " + p.reason.message
      );
    }

    if (a.status === "fulfilled") {
      setAlumni(arr(a.value, "alumni"));
    } else {
      setAlumni([]);
      errors.push(
        "Alumni: " + a.reason.message
      );
    }

    if (c.status === "fulfilled") {
      setConnections(
        arr(c.value, "connections", "network")
      );
    } else {
      setConnections([]);
      errors.push(
        "Connections: " + c.reason.message
      );
    }

    if (s.status === "fulfilled") {
      setSent(
        arr(s.value, "requests", "sentRequests")
      );
    } else {
      setSent([]);
      errors.push(
        "Sent requests: " + s.reason.message
      );
    }

    if (currentRole === "alumni") {
      try {
        const data = await request(
          "/api/connections/requests"
        );

        setInvitations(
          arr(data, "requests")
        );
      } catch (err) {
        setInvitations([]);
        errors.push(
          "Invitations: " + err.message
        );
      }
    } else {
      setInvitations([]);
    }

    setError(errors.join(" | "));
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const connectedIds = useMemo(
    () =>
      new Set(
        connections
          .map((connection) =>
            uid(otherPerson(connection, myId))
          )
          .filter(Boolean)
      ),
    [connections, myId]
  );

  const sentStatuses = useMemo(
    () =>
      new Map(
        sent.map((requestItem) => [
          uid(requestItem.receiver),
          String(
            requestItem.status || "pending"
          ).toLowerCase(),
        ])
      ),
    [sent]
  );

  const filtered = useMemo(
    () =>
      alumni.filter((person) =>
        [
          person.name,
          person.headline,
          person.company,
          person.currentCompany,
          person.branch,
          person.batch,
          person.location,
          person.college,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(
            search.trim().toLowerCase()
          )
      ),
    [alumni, search]
  );

  const sendRequest = async (person) => {
    const id = uid(person);

    if (
      !id ||
      busy ||
      role !== "student"
    ) {
      return;
    }

    setBusy(id);
    setNotice("");

    try {
      await request(
        `/api/connections/${encodeURIComponent(id)}`,
        {
          method: "POST",
          body: JSON.stringify({
            message:
              "I'd like to connect with you on NextGen Meetup.",
          }),
        }
      );

      setNotice(
        `Connection request sent to ${
          person.name || "alumni"
        }.`
      );

      const data = await request(
        "/api/connections/sent"
      );

      setSent(
        arr(data, "requests", "sentRequests")
      );
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy("");
    }
  };

  const respond = async (requestItem, action) => {
    const id = uid(requestItem);

    if (!id || busy) return;

    setBusy(id);
    setNotice("");

    try {
      await request(
        `/api/connections/${encodeURIComponent(
          id
        )}/${action}`,
        { method: "PATCH" }
      );

      setInvitations((previous) =>
        previous.filter(
          (item) => uid(item) !== id
        )
      );

      setNotice(
        action === "accept"
          ? "Connection accepted."
          : "Connection rejected."
      );

      if (action === "accept") {
        const data = await request(
          "/api/connections/my-network"
        );

        setConnections(
          arr(data, "connections", "network")
        );
      }
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy("");
    }
  };

  const tabs = [
    {
      id: "discover",
      label: "Discover People",
      icon: Search,
      count: alumni.length,
    },
    {
      id: "connections",
      label: "My Connections",
      icon: Users,
      count: connections.length,
    },
    {
      id: "invitations",
      label: "Invitations",
      icon: Inbox,
      count: invitations.length,
    },
    {
      id: "sent",
      label: "Sent Requests",
      icon: Send,
      count: sent.length,
    },
  ];

  const stats = [
    {
      label: "My Connections",
      count: connections.length,
      icon: Users,
    },
    {
      label: "Alumni Available",
      count: alumni.length,
      icon: GraduationCap,
    },
    {
      label: "Invitations",
      count: invitations.length,
      icon: Inbox,
    },
    {
      label: "Sent Requests",
      count: sent.length,
      icon: Send,
    },
  ];

  return (
    <div className="mn">
      <style>{css}</style>

      {/* FULL WIDTH HEADER */}
      <header className="mn-head">
        <div className="mn-brand">
          <div className="mn-logo">
            <GraduationCap size={25} />
          </div>

          <div>
            <div className="mn-brand-name">
              NextGen Meetup
            </div>
            <div className="mn-sub">
              Student & Alumni Network
            </div>
          </div>
        </div>

        <div className="mn-head-actions">
          <Button
            onClick={() => navigate("/alumni")}
          >
            <Users size={16} />
            Alumni Directory
          </Button>

          <Button
            primary
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Button>
        </div>
      </header>

      {/* COMPACT INTRO */}
      <section className="mn-hero">
        <div>
          <div className="mn-eyebrow">
            MY NETWORK
          </div>

          <h1>Grow Your Network</h1>
          <p>Connect with alumni and peers.</p>
        </div>

        <Button
          onClick={load}
          disabled={loading}
        >
          <RefreshCw size={16} />
          {loading
            ? "Refreshing..."
            : "Refresh Network"}
        </Button>
      </section>

      {/* ALERTS */}
      {notice && (
        <div
          className="mn-alert"
          role="status"
        >
          {notice}
        </div>
      )}

      {error && (
        <div
          className="mn-alert error"
          role="alert"
        >
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* REAL DATA STATS */}
      <div className="mn-stats">
        {stats.map(
          ({ label, count, icon: Icon }) => (
            <div
              className="mn-stat"
              key={label}
            >
              <div className="mn-stat-icon">
                <Icon size={21} />
              </div>

              <div>
                <strong>
                  {loading ? "—" : count}
                </strong>
                <span>{label}</span>
              </div>
            </div>
          )
        )}
      </div>

      {/* NAVIGATION TABS */}
      <div className="mn-panel mn-tabs">
        {tabs.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              className={`mn-tab${
                tab === item.id
                  ? " active"
                  : ""
              }`}
              onClick={() =>
                setTab(item.id)
              }
            >
              <Icon size={17} />
              {item.label}

              <span className="mn-pill">
                {loading
                  ? "…"
                  : item.count}
              </span>
            </button>
          );
        })}
      </div>

      <main className="mn-panel mn-content">
        {/* DISCOVER PEOPLE */}
        {tab === "discover" && (
          <>
            <div className="mn-content-head">
              <div>
                <h2>People You May Know</h2>
                <p>
                  Explore alumni profiles and grow
                  your network.
                </p>
              </div>

              <div className="mn-search">
                <Search size={17} />
                <input
                  placeholder="Search alumni, company, location..."
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                />
              </div>
            </div>

            {loading ? (
              <Empty
                title="Loading alumni..."
                description="Fetching real alumni profiles."
              />
            ) : !filtered.length ? (
              <Empty
                title="No alumni found"
                description="Try another search or refresh your network."
                action="Refresh"
                onAction={load}
                icon={Search}
              />
            ) : (
              <div className="mn-grid">
                {filtered.map((person) => {
                  const id = uid(person);
                  const connected =
                    connectedIds.has(id);
                  const status =
                    sentStatuses.get(id);

                  return (
                    <article
                      className="mn-person"
                      key={id}
                    >
                      <div className="mn-person-cover" />

                      <div className="mn-person-body">
                        <Avatar
                          person={person}
                          size={65}
                        />

                        <h3>
                          {person.name ||
                            "Alumni Member"}
                        </h3>

                        <div className="mn-person-detail">
                          {person.headline ||
                            person.designation ||
                            "Alumni"}
                        </div>

                        <div className="mn-person-meta">
                          <Building2 size={13} />
                          {person.company ||
                            person.currentCompany ||
                            person.college ||
                            person.branch ||
                            "Alumni Network"}
                        </div>

                        <Button
                          primary={
                            !connected &&
                            !status &&
                            role === "student"
                          }
                          disabled={
                            Boolean(busy) ||
                            connected ||
                            Boolean(status) ||
                            role !== "student"
                          }
                          onClick={() =>
                            sendRequest(person)
                          }
                        >
                          {connected ||
                          status === "accepted" ? (
                            <>
                              <Check size={16} />
                              Connected
                            </>
                          ) : status === "pending" ? (
                            "Request Sent"
                          ) : status === "rejected" ? (
                            "Request Rejected"
                          ) : role !== "student" ? (
                            "Student Only"
                          ) : busy === id ? (
                            "Sending..."
                          ) : (
                            <>
                              <UserPlus size={16} />
                              Connect
                            </>
                          )}
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* MY CONNECTIONS */}
        {tab === "connections" && (
          <>
            <div className="mn-content-head">
              <div>
                <h2>My Connections</h2>
                <p>
                  People you are connected with.
                </p>
              </div>
            </div>

            {loading ? (
              <Empty
                title="Loading connections..."
                description="Fetching your network."
              />
            ) : !connections.length ? (
              <Empty
                title="No Connections Yet"
                description="Accepted connections will appear here."
                action="Discover People"
                onAction={() =>
                  setTab("discover")
                }
              />
            ) : (
              <div className="mn-list">
                {connections.map(
                  (connection, index) => {
                    const person = otherPerson(
                      connection,
                      myId
                    );

                    return (
                      <div
                        className="mn-list-row"
                        key={
                          uid(connection) ||
                          uid(person) ||
                          index
                        }
                      >
                        <Avatar person={person} />

                        <div className="mn-list-text">
                          <h3>
                            {person?.name ||
                              "College Member"}
                          </h3>
                          <p>
                            {person?.headline ||
                              person?.location ||
                              person?.role ||
                              "Connected member"}
                          </p>
                        </div>

                        <span className="mn-status">
                          Connected
                        </span>
                      </div>
                    );
                  }
                )}
              </div>
            )}
          </>
        )}

        {/* INVITATIONS */}
        {tab === "invitations" && (
          <>
            <div className="mn-content-head">
              <div>
                <h2>Connection Invitations</h2>
                <p>
                  Review incoming requests.
                </p>
              </div>
            </div>

            {role === "student" ? (
              <Empty
                title="Alumni Invitations"
                description="Incoming invitations are available to alumni. You can follow your requests in Sent Requests."
                action="View Sent Requests"
                onAction={() =>
                  setTab("sent")
                }
                icon={Inbox}
              />
            ) : loading ? (
              <Empty
                title="Loading invitations..."
                description="Fetching requests."
              />
            ) : !invitations.length ? (
              <Empty
                title="No Pending Invitations"
                description="New connection requests will appear here."
                icon={Inbox}
              />
            ) : (
              <div className="mn-list">
                {invitations.map((item) => (
                  <div
                    className="mn-list-row"
                    key={uid(item)}
                  >
                    <Avatar
                      person={
                        item.sender || {}
                      }
                    />

                    <div className="mn-list-text">
                      <h3>
                        {item.sender?.name ||
                          "Student Member"}
                      </h3>

                      <p>
                        {item.message ||
                          item.sender?.headline ||
                          "Wants to connect"}
                      </p>
                    </div>

                    <div className="mn-actions">
                      <Button
                        danger
                        disabled={Boolean(busy)}
                        onClick={() =>
                          respond(item, "reject")
                        }
                      >
                        <X size={15} />
                        Reject
                      </Button>

                      <Button
                        primary
                        disabled={Boolean(busy)}
                        onClick={() =>
                          respond(item, "accept")
                        }
                      >
                        <Check size={15} />
                        {busy === uid(item)
                          ? "Processing..."
                          : "Accept"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* SENT REQUESTS */}
        {tab === "sent" && (
          <>
            <div className="mn-content-head">
              <div>
                <h2>Sent Requests</h2>
                <p>
                  Track your connection invitations.
                </p>
              </div>
            </div>

            {loading ? (
              <Empty
                title="Loading sent requests..."
                description="Fetching requests."
              />
            ) : !sent.length ? (
              <Empty
                title="No Sent Requests"
                description="Discover alumni and send your first connection request."
                action="Discover People"
                onAction={() =>
                  setTab("discover")
                }
                icon={Send}
              />
            ) : (
              <div className="mn-list">
                {sent.map((item, index) => (
                  <div
                    className="mn-list-row"
                    key={uid(item) || index}
                  >
                    <Avatar
                      person={
                        item.receiver || {}
                      }
                    />

                    <div className="mn-list-text">
                      <h3>
                        {item.receiver?.name ||
                          "Alumni Member"}
                      </h3>

                      <p>
                        {item.receiver?.headline ||
                          "Alumni"}
                      </p>
                    </div>

                    <span
                      className={`mn-status ${
                        item.status || "pending"
                      }`}
                    >
                      {(
                        item.status || "pending"
                      ).replace(
                        /^./,
                        (letter) =>
                          letter.toUpperCase()
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
