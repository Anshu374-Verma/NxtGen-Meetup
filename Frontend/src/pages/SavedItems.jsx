import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Bookmark, Plus, Search, ExternalLink, Pencil, Trash2, X, LoaderCircle, CheckCircle2, AlertCircle } from "lucide-react";
import { utilityApi } from "../utils/utilityApi";
const TYPES = ["All", "Post", "Job", "Project", "Event", "Alumni", "Link"];
const BLANK = { title: "", type: "link", url: "", description: "" };
// Standard Tailwind utilities; index.css must load Tailwind.
const INPUT = "block w-full min-w-0 min-h-[44px] rounded-[10px] border border-[#dbe3ee] bg-white px-3.5 py-2.5 text-sm text-[#1e293b] outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const PRIMARY = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-blue-600 bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed";
const SECONDARY = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#dfe7f1] bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50";
function safeLink(value) {
  const url = String(value || "").trim();
  if (/[\u0000-\u001f\u007f\\]/.test(url)) return null;
  if (/^\/(?!\/)/.test(url)) return url;
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : null;
  } catch { return null; }
}
function niceDate(value) {
  if (!value || Number.isNaN(new Date(value).getTime())) return "";
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
export default function SavedItems() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("All");
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState({ ...BLANK });
  const load = useCallback(async () => {
    setLoading(true); setLoadError("");
    try {
      const data = await utilityApi("/saved-items");
      setItems(Array.isArray(data?.items) ? data.items.filter(item => item && typeof item === "object") : []);
    } catch (e) { setLoadError(e.message || "Unable to load saved items."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const visible = useMemo(() => items.filter(item =>
    (type === "All" || item.type === type.toLowerCase()) &&
    `${item.title || ""} ${item.description || ""}`.toLowerCase().includes(search.trim().toLowerCase())
  ), [items, search, type]);
  const filtered = Boolean(search.trim() || type !== "All");
  function clearFilters() { setSearch(""); setType("All"); }
  function openForm(item = null) {
    setEditing(item);
    setDraft(item ? { title: String(item.title || ""), type: item.type || "link", url: String(item.url || ""), description: String(item.description || "") } : { ...BLANK });
    setError(""); setSuccess(""); setFormOpen(true);
  }
  function closeForm() {
    if (busy) return;
    setFormOpen(false); setEditing(null); setError("");
  }
  useEffect(() => {
    if (!formOpen) return;
    const onKey = e => { if (e.key === "Escape" && !busy) { setFormOpen(false); setEditing(null); setError(""); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [formOpen, busy]);
  const change = (key, value) => setDraft(previous => ({ ...previous, [key]: value }));
  async function save(e) {
    e.preventDefault();
    if (busy) return;
    const url = safeLink(draft.url);
    if (!draft.title.trim() || !url || url.length > 500) { setError("Please enter a title and a valid URL or app route."); return; }
    setBusy(true); setError(""); setSuccess("");
    try {
      await utilityApi(editing ? `/saved-items/${editing._id}` : "/saved-items", {
        method: editing ? "PATCH" : "POST",
        body: { ...draft, title: draft.title.trim(), url, description: draft.description.trim() }
      });
      setSuccess(editing ? "Saved item updated successfully." : "Item saved successfully.");
      setFormOpen(false); setEditing(null); setDraft({ ...BLANK });
      await load();
    } catch (e) { setError(e.message || "Unable to save item."); }
    finally { setBusy(false); }
  }
  async function remove(item) {
    if (busy || !window.confirm(`Remove "${item.title}" from saved items?`)) return;
    setBusy(true); setError(""); setSuccess("");
    try {
      await utilityApi(`/saved-items/${item._id}`, { method: "DELETE" });
      setItems(previous => previous.filter(x => x._id !== item._id));
      setSuccess("Item removed successfully.");
    } catch (e) { setError(e.message || "Unable to remove item."); }
    finally { setBusy(false); }
  }
  function openItem(item) {
    const url = safeLink(item.url);
    if (!url) { setError("This saved link is invalid."); return; }
    if (url.startsWith("/")) navigate(url);
    else window.open(url, "_blank", "noopener,noreferrer");
  }
  return (
    <div className="min-h-screen w-full bg-[#f5f7fb] text-[#142b50] font-sans" style={{ colorScheme: "light" }}>
      {/* Campus Buzz style full-width header */}
      <header className="w-full border-b border-[#e2e8f0] bg-white">
        <div className="flex min-h-[80px] w-full flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-12">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><Bookmark size={23} /></div>
            <div>
              <h1 className="m-0 text-xl font-bold leading-tight text-[#142b50]">Saved Items</h1>
              <p className="mt-1 text-xs text-slate-500">NextGen Meetup community</p>
            </div>
          </div>
          <button type="button" className={SECONDARY} onClick={() => navigate("/dashboard")}><ArrowLeft size={16} /> Dashboard</button>
        </div>
      </header>
      <main className="w-full px-5 pb-16 pt-8 sm:px-8 lg:px-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="m-0 text-[28px] font-bold leading-tight tracking-tight text-[#142b50]">Your saved resources</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">Find your bookmarked posts, jobs, projects and useful links.</p>
          </div>
          <button type="button" disabled={busy} onClick={() => openForm()} className={PRIMARY}><Plus size={18} /> Add Item</button>
        </div>
        {success && <div role="status" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"><span className="flex items-center gap-2"><CheckCircle2 size={18}/>{success}</span><button type="button" onClick={() => setSuccess("")} aria-label="Dismiss success"><X size={17}/></button></div>}
        {error && !formOpen && <div role="alert" className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><span className="flex items-center gap-2"><AlertCircle size={18}/>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X size={17}/></button></div>}
        <section className="overflow-hidden rounded-[16px] border border-[#e2e8f0] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:p-6">
            <div className="relative min-w-0 flex-1">
              <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="search" aria-label="Search saved items" placeholder="Search saved items..." value={search} onChange={e => setSearch(e.target.value)} className="block w-full min-h-[44px] rounded-[10px] border border-[#dbe3ee] bg-white py-2.5 pl-11 pr-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <select aria-label="Filter by category" value={type} onChange={e => setType(e.target.value)} className={`${INPUT} cursor-pointer sm:max-w-[220px]`}>
              {TYPES.map(name => <option key={name} value={name}>{name === "All" ? "All categories" : name}</option>)}
            </select>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#f8fafc] px-5 py-3.5 sm:px-6">
            <h3 className="m-0 text-sm font-semibold text-[#142b50]">Saved collection</h3>
            <div className="flex items-center gap-4 text-xs text-slate-500">
              {loading ? "Loading..." : `${visible.length} of ${items.length} items`}
              {filtered && <button type="button" onClick={clearFilters} className="cursor-pointer font-semibold text-blue-600 hover:underline">Clear filters</button>}
            </div>
          </div>
          {loading ? <div className="flex min-h-[300px] items-center justify-center gap-3 p-8 text-sm text-slate-500"><LoaderCircle size={22} className="animate-spin text-blue-600"/> Loading saved items...</div>
          : loadError ? <div role="alert" className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-8 text-center"><AlertCircle size={32} className="text-red-500"/><h3 className="font-semibold text-[#142b50]">Unable to load saved items</h3><p className="text-sm text-slate-500">{loadError}</p><button type="button" className={SECONDARY} onClick={load}>Try Again</button></div>
          : visible.length === 0 ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center px-6 py-12 text-center">
              <div className="mb-5 grid h-16 w-16 place-items-center rounded-[16px] bg-blue-50 text-blue-600"><Bookmark size={30} strokeWidth={1.7}/></div>
              <h3 className="m-0 text-lg font-bold text-[#142b50]">{filtered ? "No matching items" : "No saved items yet"}</h3>
              <p className="mt-2 max-w-[390px] text-sm leading-relaxed text-slate-500">{filtered ? "Try another search or category." : "Save interesting opportunities and useful resources to find them easily later."}</p>
              <button type="button" disabled={busy} className={`${PRIMARY} mt-5`} onClick={filtered ? clearFilters : () => openForm()}>{!filtered && <Plus size={17}/>} {filtered ? "Clear filters" : "Add Saved Item"}</button>
            </div>
          ) : <div>
            {visible.map(item => {
              return <article key={item._id} className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 last:border-b-0 hover:bg-slate-50 sm:px-6 md:flex-row md:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><Bookmark size={21}/></div>
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 break-words text-base font-semibold text-[#142b50]">{item.title}</h3>
                    {item.description && <p className="mt-1.5 break-words text-sm leading-relaxed text-slate-500">{item.description}</p>}
                    <p className="mt-2 text-xs text-slate-500"><span className="font-semibold capitalize text-blue-600">{item.type}</span>{niceDate(item.createdAt) && ` · ${niceDate(item.createdAt)}`}</p>
                    <p title={item.url} className="mt-1 truncate text-xs text-slate-500">{item.url}</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button type="button" className={PRIMARY} onClick={() => openItem(item)}>Open <ExternalLink size={15}/></button>
                  <button type="button" disabled={busy} className={SECONDARY} onClick={() => openForm(item)} aria-label={`Edit ${item.title}`}><Pencil size={15}/> Edit</button>
                  <button type="button" disabled={busy} className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] border border-red-200 bg-white px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50" onClick={() => remove(item)} aria-label={`Remove ${item.title}`}><Trash2 size={15}/> Remove</button>
                </div>
              </article>;
            })}
          </div>}
        </section>
      </main>
      {formOpen && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4" onMouseDown={e => { if (e.target === e.currentTarget) closeForm(); }}>
        <form onSubmit={save} role="dialog" aria-modal="true" aria-labelledby="saved-title" className="max-h-[90dvh] w-full max-w-[520px] overflow-y-auto rounded-[16px] bg-white text-[#142b50] shadow-xl">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-5"><h2 id="saved-title" className="m-0 text-lg font-bold text-[#142b50]">{editing ? "Edit Saved Item" : "Add Saved Item"}</h2><button type="button" disabled={busy} onClick={closeForm} className="cursor-pointer rounded-md p-1 text-slate-500 hover:bg-slate-100" aria-label="Close"><X size={21}/></button></div>
          <div className="grid gap-4 p-6">
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <label className="block"><span className="mb-2 block text-sm font-semibold text-[#142b50]">Title *</span><input autoFocus required maxLength={120} disabled={busy} className={INPUT} value={draft.title} onChange={e => change("title", e.target.value)} placeholder="Enter item title"/></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold text-[#142b50]">Category</span><select disabled={busy} className={INPUT} value={draft.type} onChange={e => change("type", e.target.value)}>{TYPES.slice(1).map(name => <option key={name} value={name.toLowerCase()}>{name}</option>)}</select></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold text-[#142b50]">Link or app route *</span><input required maxLength={500} disabled={busy} className={INPUT} value={draft.url} onChange={e => change("url", e.target.value)} placeholder="https://example.com or /jobs"/></label>
            <label className="block"><span className="mb-2 block text-sm font-semibold text-[#142b50]">Note (optional)</span><textarea rows={3} maxLength={500} disabled={busy} className={`${INPUT} resize-y`} value={draft.description} onChange={e => change("description", e.target.value)} placeholder="Add a short note..."/></label>
          </div>
          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4"><button type="button" disabled={busy} onClick={closeForm} className={SECONDARY}>Cancel</button><button type="submit" disabled={busy} className={PRIMARY}>{busy && <LoaderCircle size={16} className="animate-spin"/>}{busy ? "Saving..." : editing ? "Save Changes" : "Save Item"}</button></div>
        </form>
      </div>}
    </div>
  );
}
