import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, BookOpen, ChevronDown, ChevronUp, CircleHelp, LifeBuoy,
  MessageSquareText, RefreshCw, Search, Send, LoaderCircle,
  CheckCircle2, AlertCircle, X,
} from "lucide-react";
import { utilityApi } from "../utils/utilityApi";

const FAQ = [
  { question: "How do I update my profile?", answer: "Open Dashboard → My Profile. Click Edit Profile, update your details and save." },
  { question: "Why is my CV Generator locked?", answer: "Your profile must be at least 70% complete. Add your name, headline, college, bio, education, skills and projects in My Profile." },
  { question: "Where can I find alumni?", answer: "Open Alumni Directory to explore alumni and My Network to manage your connections." },
  { question: "How do I find internships?", answer: "Open Jobs & Internships from the Dashboard sidebar to explore available opportunities." },
  { question: "How do Saved Items work?", answer: "Open Saved Items, click Add Item, paste a valid link or app route, and save. You can edit, open or remove it later." },
  { question: "How do I change my password?", answer: "Open Settings → Change Password. Enter your current password and a new password with at least 8 characters." },
];
const CATEGORIES = ["Technical Issue", "Account", "CV Generator", "Jobs & Internships", "Networking", "Other"];
const EMPTY = { category: "Technical Issue", subject: "", message: "" };
// Important spacing utilities prevent the old global reset from collapsing this page.
const INPUT = "block w-full min-h-[46px] rounded-[11px] border border-[#dbe3ee] bg-white !px-4 !py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:opacity-60";
const PRIMARY = "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[11px] border border-blue-600 bg-blue-600 !px-5 !py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#dfe7f1] bg-white !px-4 !py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60";

function Panel({ icon: Icon, title, subtitle, action, children }) {
  return (
    <section className="min-w-0 overflow-hidden rounded-xl border border-[#e2e8f0] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e8edf5] !px-5 !py-4 sm:!px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#eaf1ff] text-blue-600"><Icon size={20} /></div>
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#142b50]">{title}</h2>
            {subtitle && <p className="!mt-1 text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="!p-5 sm:!p-6">{children}</div>
    </section>
  );
}

function Notice({ error, children, onClose }) {
  const Icon = error ? AlertCircle : CheckCircle2;
  return (
    <div role={error ? "alert" : "status"} className={`!mb-5 flex items-start justify-between gap-3 rounded-xl border !px-4 !py-3 text-sm ${error ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700"}`}>
      <span className="flex items-start gap-2"><Icon size={18} className="shrink-0" />{children}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss message" className="cursor-pointer"><X size={18} /></button>
    </div>
  );
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function HelpSupport() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(-1);
  const [tickets, setTickets] = useState([]);
  const [draft, setDraft] = useState({ ...EMPTY });
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const result = await utilityApi("/support/tickets");
      setTickets(Array.isArray(result.tickets) ? result.tickets : []);
    } catch (e) {
      setLoadError(e.message || "Unable to load support requests.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTickets(); }, [loadTickets]);

  const filtered = useMemo(() => FAQ.filter((item) =>
    `${item.question} ${item.answer}`.toLowerCase().includes(query.trim().toLowerCase())
  ), [query]);

  function change(key, value) {
    setDraft((previous) => ({ ...previous, [key]: value }));
  }

  async function submitTicket(event) {
    event.preventDefault();
    if (sending) return;
    setError("");
    setSuccess("");
    const subject = draft.subject.trim();
    const message = draft.message.trim();
    if (subject.length < 5 || message.length < 15) {
      setError("Subject must contain at least 5 characters and message at least 15 characters.");
      return;
    }
    setSending(true);
    try {
      await utilityApi("/support/tickets", {
        method: "POST",
        body: { category: draft.category, subject, message },
      });
      setDraft({ ...EMPTY });
      setSuccess("Support request submitted. You can track it below.");
      await loadTickets();
    } catch (e) {
      setError(e.message || "Unable to submit your request.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#f5f7fb] font-sans text-[#142b50] [color-scheme:light]">
      <header className="w-full border-b border-[#e7edf5] bg-white">
        <div className="flex min-h-[80px] w-full flex-wrap items-center justify-between gap-4 !px-5 !py-4 sm:!px-8 lg:!px-[4vw]">
          <div className="flex items-center gap-[13px]">
            <div className="grid h-[43px] w-[43px] shrink-0 place-items-center rounded-[13px] bg-[#eaf1ff] text-blue-600"><CircleHelp size={23} /></div>
            <div>
              <h1 className="text-[19px] font-bold leading-tight tracking-tight text-[#142b50]">Help &amp; Support</h1>
              <p className="!mt-1 text-xs text-slate-500">NextGen Meetup community</p>
            </div>
          </div>
          <button type="button" onClick={() => navigate("/dashboard")} className={SECONDARY}><ArrowLeft size={16} /> Dashboard</button>
        </div>
      </header>

      <main className="w-full !px-5 !pb-16 !pt-8 sm:!px-8 lg:!px-[4vw]">
        <div className="!mb-7">
          <h2 className="text-2xl font-semibold tracking-tight text-[#142b50] sm:text-[30px]">How can we help you?</h2>
          <p className="!mt-2 text-sm leading-relaxed text-slate-500">Find quick answers or send a support request to our team.</p>
        </div>
        {error && <Notice error onClose={() => setError("")}>{error}</Notice>}
        {success && <Notice onClose={() => setSuccess("")}>{success}</Notice>}

        <div className="grid items-start gap-6 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="min-w-0">
            <Panel icon={BookOpen} title="Frequently Asked Questions" subtitle="Quick answers to common questions">
              <div className="relative !mb-5">
                <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="search" aria-label="Search questions" placeholder="Search questions..." value={query} onChange={(e) => setQuery(e.target.value)} className="block min-h-[46px] w-full rounded-[11px] border border-[#dbe3ee] bg-white !py-3 !pl-11 !pr-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              {filtered.length === 0 ? (
                <div className="rounded-xl bg-slate-50 !p-5 text-center text-sm text-slate-500">No matching FAQs. You can submit a support request.</div>
              ) : (
                <div className="divide-y divide-[#e7edf5] overflow-hidden rounded-xl border border-[#e7edf5]">
                  {filtered.map((item) => {
                    const index = FAQ.indexOf(item);
                    const open = expanded === index;
                    return (
                      <div key={item.question}>
                        <button type="button" aria-expanded={open} aria-controls={`faq-answer-${index}`} onClick={() => setExpanded(open ? -1 : index)} className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 bg-white !px-4 !py-4 text-left text-sm font-semibold text-[#142b50] hover:bg-slate-50">
                          {item.question}
                          {open ? <ChevronUp size={17} className="shrink-0 text-blue-600" /> : <ChevronDown size={17} className="shrink-0 text-slate-400" />}
                        </button>
                        {open && <p id={`faq-answer-${index}`} className="border-t border-[#e7edf5] bg-[#f8fafc] !px-4 !py-4 text-sm leading-6 text-slate-600">{item.answer}</p>}
                      </div>
                    );
                  })}
                </div>
              )}
            </Panel>

          </div>

          <Panel icon={LifeBuoy} title="Contact Support" subtitle="Send a request to the support team">
            <p className="!mb-5 text-sm leading-6 text-slate-500">Describe your issue and track your request from your account.</p>
            <form onSubmit={submitTicket} className="grid gap-5">
              <label className="block">
                <span className="!mb-2 block text-sm font-semibold text-[#34445d]">Issue category</span>
                <select disabled={sending} value={draft.category} onChange={(e) => change("category", e.target.value)} className={`${INPUT} cursor-pointer`}>
                  {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="!mb-2 block text-sm font-semibold text-[#34445d]">Subject</span>
                <input required minLength={5} maxLength={120} disabled={sending} value={draft.subject} onChange={(e) => change("subject", e.target.value)} placeholder="Briefly describe your issue" className={INPUT} />
              </label>
              <label className="block">
                <span className="!mb-2 block text-sm font-semibold text-[#34445d]">Message</span>
                <textarea required rows={6} minLength={15} maxLength={2000} disabled={sending} value={draft.message} onChange={(e) => change("message", e.target.value)} placeholder="What happened? What did you expect?" className={`${INPUT} min-h-[150px] resize-y`} />
                <span className="!mt-2 block text-right text-xs text-slate-500">{draft.message.length}/2000</span>
              </label>
              <button type="submit" disabled={sending} className={`${PRIMARY} w-full`}>
                {sending ? <LoaderCircle size={17} className="animate-spin" /> : <Send size={17} />}
                {sending ? "Submitting..." : "Submit Request"}
              </button>
            </form>
            <p className="!mt-5 border-t border-[#e7edf5] !pt-4 text-xs leading-5 text-slate-500">Requests remain open until a support admin reviews them. Submission does not send an email automatically.</p>
          </Panel>
          <div className="min-w-0 lg:col-span-2">
            <Panel icon={MessageSquareText} title={`My Support Requests (${tickets.length})`} subtitle="Track your submitted requests" action={<button type="button" disabled={loading || sending} onClick={loadTickets} className={SECONDARY}><RefreshCw size={15} className={loading ? "animate-spin" : ""} /> Refresh</button>}>
              {loading ? (
                <div className="flex min-h-32 items-center justify-center gap-2 text-sm text-slate-500"><LoaderCircle size={20} className="animate-spin text-blue-600" /> Loading requests...</div>
              ) : loadError ? (
                <div role="alert" className="rounded-xl border border-red-100 bg-red-50 !p-4 text-sm text-red-700">{loadError}<button type="button" onClick={loadTickets} className="!ml-3 font-semibold underline">Try again</button></div>
              ) : tickets.length === 0 ? (
                <div className="flex min-h-36 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#dce5f1] bg-[#fbfcfe] !p-6 text-center">
                  <MessageSquareText size={29} className="text-slate-400" />
                  <h3 className="text-sm font-semibold text-[#142b50]">No support requests yet</h3>
                  <p className="text-xs text-slate-500">Your submitted requests will appear here.</p>
                </div>
              ) : (
                <div className="grid gap-3">
                  {tickets.map((ticket) => (
                    <article key={ticket._id} className="min-w-0 rounded-xl border border-[#e4eaf3] bg-[#f8fafc] !p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="break-words text-sm font-semibold text-[#142b50]">{ticket.subject}</h3>
                        <span className={`rounded-md !px-2.5 !py-1 text-xs font-semibold capitalize ${ticket.status === "resolved" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{ticket.status || "open"}</span>
                      </div>
                      <p className="!mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{ticket.message}</p>
                      {ticket.reply && <p className="!mt-3 whitespace-pre-wrap break-words rounded-lg bg-green-50 !p-3 text-sm text-green-800"><strong>Support reply:</strong> {ticket.reply}</p>}
                      <p className="!mt-3 text-xs text-slate-500">{ticket.category}{formatDate(ticket.createdAt) && ` · ${formatDate(ticket.createdAt)}`}</p>
                    </article>
                  ))}
                </div>
              )}
            </Panel>
          </div>
        </div>
      </main>
    </div>
  );
}
