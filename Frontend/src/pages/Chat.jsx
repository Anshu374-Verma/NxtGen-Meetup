
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { io } from "socket.io-client";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  ArrowLeft,
  CheckCheck,
  GraduationCap,
  Loader2,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

/* ==========================================
   HELPERS
========================================== */

async function request(path, options = {}) {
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
      data.message || `Request failed: ${response.status}`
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

function getUsers(data) {
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.data?.users)) {
    return data.data.users;
  }
  return [];
}

function getMessages(data) {
  if (Array.isArray(data?.messages)) {
    return data.messages;
  }

  if (Array.isArray(data?.data?.messages)) {
    return data.data.messages;
  }

  return [];
}

function initials(name = "User") {
  return String(name || "User")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

function timeLabel(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function dateLabel(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mergeMessages(oldMessages, newMessages) {
  const map = new Map();

  [...oldMessages, ...newMessages].forEach((message) => {
    const id = getId(message);
    if (id) map.set(id, message);
  });

  return Array.from(map.values()).sort(
    (a, b) =>
      new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime() ||
      getId(a).localeCompare(getId(b))
  );
}

/* ==========================================
   AVATAR
========================================== */

function Avatar({ user, online = false, size = "md" }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [user?.profileImage]);

  const dimension =
    size === "lg" ? "h-12 w-12" : "h-11 w-11";

  return (
    <div className="relative shrink-0">
      <div
        className={`flex ${dimension} items-center justify-center overflow-hidden rounded-2xl bg-blue-100 text-sm font-bold text-blue-700`}
      >
        {user?.profileImage && !imageError ? (
          <img
            src={user.profileImage}
            alt={user.name || "User"}
            className="h-full w-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          initials(user?.name)
        )}
      </div>

      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-emerald-500" />
      )}
    </div>
  );
}

/* ==========================================
   CHAT PAGE
========================================== */

export default function Chat() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedUserId = searchParams.get("user") || "";

  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState([]);

  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  const [error, setError] = useState("");
  const [onlineIds, setOnlineIds] = useState([]);
  const [typingIds, setTypingIds] = useState([]);
  const [connected, setConnected] = useState(false);

  const socketRef = useRef(null);
  const selectedRef = useRef("");
  const meRef = useRef("");
  const messagesRef = useRef([]);

  const listRef = useRef(null);
  const bottomRef = useRef(null);

  const typingTimerRef = useRef(null);
  const requestRef = useRef(0);
  const scrollRestoreRef = useRef(null);
  const scrollBottomRef = useRef(true);

  const selected = useMemo(
    () =>
      users.find(
        (entry) => getId(entry.user) === selectedId
      ),
    [users, selectedId]
  );

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((entry) => {
      const user = entry.user || {};

      return [
        user.name,
        user.email,
        user.headline,
        user.branch,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [users, search]);

  /* ==========================================
     DATA
  ========================================== */

  const loadUsers = useCallback(async () => {
    const data = await request("/api/chat/users");
    const result = getUsers(data);

    setUsers(result);
    return result;
  }, []);

  const markRead = useCallback(async (otherId) => {
    if (!otherId) return;

    await request(
      `/api/chat/${encodeURIComponent(otherId)}/read`,
      { method: "PATCH" }
    );

    setUsers((previous) =>
      previous.map((entry) =>
        getId(entry.user) === otherId
          ? { ...entry, unreadCount: 0 }
          : entry
      )
    );
  }, []);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    meRef.current = getId(me);
  }, [me]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    let active = true;

    async function initialize() {
      setLoading(true);

      try {
        const [profileData, chatData] = await Promise.all([
          request("/api/auth/me"),
          request("/api/chat/users"),
        ]);

        if (!active) return;

        const currentUser =
          profileData.user ||
          profileData.data?.user ||
          profileData.data ||
          {};

        setMe(currentUser);
        meRef.current = getId(currentUser);
        setUsers(getUsers(chatData));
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

  /* ==========================================
     URL SELECTION
  ========================================== */

  useEffect(() => {
    if (loading) return;

    if (!requestedUserId) {
      setSelectedId("");
      return;
    }

    if (
      users.some(
        (entry) => getId(entry.user) === requestedUserId
      )
    ) {
      setSelectedId(requestedUserId);
    }
  }, [requestedUserId, users, loading]);

  /* ==========================================
     SOCKET
  ========================================== */

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const socket = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("chat:presence:get");
      loadUsers().catch(console.error);
    });

    socket.on("disconnect", () => {
      setConnected(false);
      setOnlineIds([]);
    });

    socket.on("connect_error", () => {
      setConnected(false);
    });

    socket.on("chat:presence:list", (ids) => {
      setOnlineIds(
        Array.isArray(ids) ? ids.map(String) : []
      );
    });

    socket.on("chat:presence", ({ userId, online }) => {
      const id = String(userId || "");
      if (!id) return;

      setOnlineIds((previous) =>
        online
          ? [...new Set([...previous, id])]
          : previous.filter((item) => item !== id)
      );
    });

    socket.on("chat:typing", ({ senderId, typing }) => {
      const id = String(senderId || "");
      if (!id) return;

      setTypingIds((previous) =>
        typing
          ? [...new Set([...previous, id])]
          : previous.filter((item) => item !== id)
      );
    });

    socket.on("chat:message", (message) => {
      const senderId = getId(message.sender);
      const receiverId = getId(message.receiver);
      const myId = meRef.current;

      if (!myId) return;

      const otherId =
        senderId === myId ? receiverId : senderId;

      if (selectedRef.current === otherId) {
        scrollBottomRef.current = true;

        setMessages((previous) =>
          mergeMessages(previous, [message])
        );

        if (receiverId === myId) {
          markRead(otherId).catch(console.error);
        }
      }

      loadUsers().catch(console.error);
    });

    socket.on("chat:read", () => {
      loadUsers().catch(console.error);
    });

    return () => {
      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [loadUsers, markRead]);

  /* ==========================================
     LOAD CONVERSATION
  ========================================== */

  useEffect(() => {
    const otherId = selectedId;
    const sequence = ++requestRef.current;

    selectedRef.current = otherId;
    messagesRef.current = [];
    scrollRestoreRef.current = null;
    scrollBottomRef.current = true;

    setMessages([]);
    setHasMore(false);
    setMessagesLoading(Boolean(otherId));

    if (!otherId) return;

    let active = true;

    async function fetchMessages() {
      try {
        const data = await request(
          `/api/chat/${encodeURIComponent(otherId)}/messages`
        );

        if (
          !active ||
          sequence !== requestRef.current
        ) {
          return;
        }

        setMessages((previous) =>
          mergeMessages(getMessages(data), previous)
        );

        setHasMore(Boolean(data.hasMore));
        await markRead(otherId);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setMessagesLoading(false);
      }
    }

    fetchMessages();

    return () => {
      active = false;
    };
  }, [selectedId, markRead]);

  /* ==========================================
     SCROLL
  ========================================== */

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    if (scrollRestoreRef.current) {
      const { height, top } = scrollRestoreRef.current;

      list.scrollTop =
        list.scrollHeight - height + top;

      scrollRestoreRef.current = null;
      scrollBottomRef.current = false;
      return;
    }

    if (scrollBottomRef.current) {
      bottomRef.current?.scrollIntoView({
        block: "end",
        behavior: "auto",
      });
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      clearTimeout(typingTimerRef.current);
    };
  }, []);

  /* ==========================================
     ACTIONS
  ========================================== */

  function openChat(id) {
    if (id === selectedRef.current) return;

    if (selectedRef.current) {
      socketRef.current?.emit("chat:typing", {
        receiverId: selectedRef.current,
        typing: false,
      });
    }

    clearTimeout(typingTimerRef.current);

    setDraft("");
    selectedRef.current = id;
    setSelectedId(id);
    setSearchParams(id ? { user: id } : {});
  }

  function updateDraft(value) {
    setDraft(value);

    if (!selectedId) return;

    socketRef.current?.emit("chat:typing", {
      receiverId: selectedId,
      typing: Boolean(value.trim()),
    });

    clearTimeout(typingTimerRef.current);

    const receiverId = selectedId;

    typingTimerRef.current = setTimeout(() => {
      socketRef.current?.emit("chat:typing", {
        receiverId,
        typing: false,
      });
    }, 1000);
  }

  async function sendMessage(event) {
    event.preventDefault();

    const text = draft.trim();
    const receiverId = selectedRef.current;

    if (!text || !receiverId || sending) return;

    setSending(true);
    setError("");

    try {
      const data = await request(
        `/api/chat/${encodeURIComponent(receiverId)}/messages`,
        {
          method: "POST",
          body: JSON.stringify({ text }),
        }
      );

      if (selectedRef.current === receiverId) {
        scrollBottomRef.current = true;

        if (data.message) {
          setMessages((previous) =>
            mergeMessages(previous, [data.message])
          );
        }

        setDraft("");
      }

      clearTimeout(typingTimerRef.current);

      socketRef.current?.emit("chat:typing", {
        receiverId,
        typing: false,
      });

      loadUsers().catch(console.error);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  async function loadOlder() {
    if (
      !selectedId ||
      !hasMore ||
      loadingMore ||
      messagesLoading
    ) {
      return;
    }

    const otherId = selectedId;
    const sequence = requestRef.current;
    const oldest = messagesRef.current[0];

    if (!oldest?.createdAt) return;

    const list = listRef.current;

    if (list) {
      scrollRestoreRef.current = {
        height: list.scrollHeight,
        top: list.scrollTop,
      };
    }

    scrollBottomRef.current = false;
    setLoadingMore(true);

    try {
      const data = await request(
        `/api/chat/${encodeURIComponent(otherId)}/messages?before=${encodeURIComponent(
          oldest.createdAt
        )}`
      );

      if (
        selectedRef.current !== otherId ||
        requestRef.current !== sequence
      ) {
        scrollRestoreRef.current = null;
        return;
      }

      setMessages((previous) =>
        mergeMessages(getMessages(data), previous)
      );

      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      scrollRestoreRef.current = null;
      setError(err.message);
    } finally {
      setLoadingMore(false);
    }
  }

  /* ==========================================
     RENDER
  ========================================== */

  let previousDate = "";

  return (
    <div className="flex h-dvh w-full min-w-0 flex-col overflow-hidden bg-slate-100 text-slate-800">

      {/* ======================================
          TOP HEADER
      ====================================== */}

      <header className="flex w-full shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-8 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
            <GraduationCap size={23} />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-slate-900 sm:text-xl">
              NextGen{" "}
              <span className="text-blue-600">
                Meetup
              </span>
            </h1>

            <p className="mt-0.5 text-[11px] text-slate-500">
              Messages
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate("/my-network")}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 sm:px-4"
          >
            <Users size={16} />
            <span className="hidden sm:inline">
              My Network
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-3 text-xs font-semibold text-white transition hover:bg-blue-700 sm:px-4"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">
              Dashboard
            </span>
          </button>
        </div>
      </header>

      {/* ERROR */}

      {error && (
        <div
          role="alert"
          className="mx-5 mt-3 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
        >
          <span className="flex-1">{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            className="cursor-pointer"
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ======================================
          CHAT LAYOUT
      ====================================== */}

      <main className="flex min-h-0 w-full min-w-0 flex-1 overflow-hidden bg-white">

        {/* ==================================
            LEFT SIDEBAR
        ================================== */}

        <aside
          className={`${
            selectedId ? "hidden md:flex" : "flex"
          } min-h-0 w-full shrink-0 flex-col border-r border-slate-200 bg-white md:w-[320px] lg:w-[350px] xl:w-[380px]`}
        >
          {/* SIDEBAR TOP */}

          <div className="shrink-0 border-b border-slate-100 px-5 pb-5 pt-6 sm:px-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900">
                  Conversations
                  <span className="ml-2 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                    {users.length}
                  </span>
                </h2>
              </div>

              <button
                type="button"
                title="Refresh"
                aria-label="Refresh conversations"
                onClick={() =>
                  loadUsers().catch((err) =>
                    setError(err.message)
                  )
                }
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-600"
              >
                <RefreshCw size={17} />
              </button>
            </div>

            {/* SEARCH */}

            <div className="mt-5 flex h-11 items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 focus-within:border-blue-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
              <Search
                size={17}
                className="shrink-0 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search messages"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* CONVERSATION ROWS */}

          <div className="min-h-0 flex-1 overflow-y-auto py-2">
            {loading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500">
                <Loader2
                  size={17}
                  className="animate-spin"
                />
                Loading...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <MessageCircle
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm font-medium text-slate-600">
                  No conversations
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/my-network")}
                  className="mt-4 cursor-pointer text-xs font-semibold text-blue-600 hover:underline"
                >
                  Find connections
                </button>
              </div>
            ) : (
              filteredUsers.map((entry) => {
                const user = entry.user || {};
                const id = getId(user);
                const active = selectedId === id;
                const online = onlineIds.includes(id);
                const typing = typingIds.includes(id);
                const unread =
                  Number(entry.unreadCount) || 0;

                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => openChat(id)}
                    className={`flex w-full cursor-pointer items-center gap-3.5 border-l-[3px] px-5 py-4 text-left transition-all sm:px-6 ${
                      active
                        ? "border-blue-600 bg-blue-50"
                        : "border-transparent hover:bg-slate-50"
                    }`}
                  >
                    <Avatar
                      user={user}
                      online={online}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3
                          className={`truncate text-sm font-bold ${
                            active
                              ? "text-blue-700"
                              : "text-slate-900"
                          }`}
                        >
                          {user.name || "Member"}
                        </h3>

                        <span className="shrink-0 text-[10px] text-slate-400">
                          {timeLabel(
                            entry.lastMessage?.createdAt
                          )}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between gap-2">
                        <p
                          className={`truncate text-xs ${
                            typing
                              ? "font-medium text-blue-600"
                              : unread
                              ? "font-semibold text-slate-700"
                              : "text-slate-500"
                          }`}
                        >
                          {typing
                            ? "Typing..."
                            : entry.lastMessage?.text ||
                              "Start a conversation"}
                        </p>

                        {unread > 0 && (
                          <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                            {unread > 99 ? "99+" : unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* SIDEBAR FOOTER */}

          <div className="flex shrink-0 items-center gap-2 border-t border-slate-100 px-6 py-3">
            <span
              className={`h-2 w-2 rounded-full ${
                connected
                  ? "bg-emerald-500"
                  : "bg-slate-300"
              }`}
            />

            <span className="text-[11px] text-slate-500">
              {connected ? "Connected" : "Connecting"}
            </span>
          </div>
        </aside>

        {/* ==================================
            RIGHT CHAT PANEL
        ================================== */}

        <section
          className={`${
            selectedId ? "flex" : "hidden md:flex"
          } min-h-0 min-w-0 flex-1 flex-col bg-white`}
        >
          {!selected ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <MessageCircle size={30} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-slate-900">
                Select a conversation
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Choose a connection to start messaging.
              </p>
            </div>
          ) : (
            <>
              {/* ACTIVE CHAT HEADER */}

              <div className="flex h-[78px] shrink-0 items-center gap-3.5 border-b border-slate-200 bg-white px-5 sm:px-7 lg:px-9">
                <button
                  type="button"
                  onClick={() => openChat("")}
                  aria-label="Back to conversations"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
                >
                  <ArrowLeft size={19} />
                </button>

                <Avatar
                  user={selected.user}
                  online={onlineIds.includes(selectedId)}
                />

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-slate-900">
                    {selected.user?.name || "Member"}
                  </h3>

                  <p
                    className={`mt-1 text-xs ${
                      typingIds.includes(selectedId)
                        ? "text-blue-600"
                        : onlineIds.includes(selectedId)
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }`}
                  >
                    {typingIds.includes(selectedId)
                      ? "Typing..."
                      : onlineIds.includes(selectedId)
                      ? "Online"
                      : "Offline"}
                  </p>
                </div>
              </div>

              {/* MESSAGE HISTORY */}

              <div
                ref={listRef}
                className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-[#f8faff] px-5 py-6 sm:px-8 lg:px-10"
              >
                {hasMore && (
                  <button
                    type="button"
                    onClick={loadOlder}
                    disabled={loadingMore}
                    className="self-center cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                  >
                    {loadingMore
                      ? "Loading..."
                      : "Load older messages"}
                  </button>
                )}

                {messagesLoading && (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-slate-500">
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                    Loading messages...
                  </div>
                )}

                {!messagesLoading &&
                  messages.length === 0 && (
                    <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                      Start your conversation
                    </div>
                  )}

                {messages.map((message) => {
                  const mine =
                    getId(message.sender) === getId(me);

                  const date = dateLabel(message.createdAt);
                  const showDate = date !== previousDate;

                  previousDate = date;

                  return (
                    <React.Fragment key={getId(message)}>
                      {showDate && (
                        <div className="my-2 self-center rounded-full bg-white px-3 py-1.5 text-[11px] font-medium text-slate-500 shadow-sm">
                          {date}
                        </div>
                      )}

                      <div
                        className={`flex w-full ${
                          mine
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        <div
                          className={`w-fit max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[70%] lg:max-w-[60%] ${
                            mine
                              ? "rounded-br-md bg-blue-600 text-white"
                              : "rounded-bl-md border border-slate-200 bg-white text-slate-800"
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words text-[13px] leading-6">
                            {message.text}
                          </p>

                          <div
                            className={`mt-1.5 flex items-center justify-end gap-1 text-[10px] ${
                              mine
                                ? "text-blue-100"
                                : "text-slate-400"
                            }`}
                          >
                            {timeLabel(message.createdAt)}

                            {mine && (
                              <CheckCheck size={13} />
                            )}
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}

                <div ref={bottomRef} />
              </div>

              {/* MESSAGE COMPOSER */}

              <form
                onSubmit={sendMessage}
                className="flex shrink-0 items-center gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:px-8 lg:px-10"
              >
                <div className="flex h-12 min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-blue-400 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100">
                  <input
                    type="text"
                    value={draft}
                    onChange={(event) =>
                      updateDraft(event.target.value)
                    }
                    maxLength={2000}
                    disabled={messagesLoading}
                    placeholder="Type a message..."
                    className="h-full min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50"
                  />
                </div>

                <button
                  type="submit"
                  disabled={
                    !draft.trim() ||
                    sending ||
                    messagesLoading
                  }
                  className="flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-6"
                >
                  {sending ? (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  ) : (
                    <Send size={17} />
                  )}

                  <span className="hidden sm:inline">
                    Send
                  </span>
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
