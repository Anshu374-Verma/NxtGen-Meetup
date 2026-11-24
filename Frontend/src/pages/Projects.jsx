import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, FolderKanban, ExternalLink, Pencil, Trash2, LoaderCircle, UserRound, CalendarDays, Code2, CheckCircle2, AlertCircle, Image as ImageIcon } from "lucide-react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const CATEGORIES = ["Web Development", "Mobile App", "AI / ML", "Data Science", "Cybersecurity", "IoT", "Other"];
const BLANK = { title: "", description: "", category: "Web Development", technologies: "", githubUrl: "", liveUrl: "", imageUrl: "" };
const idOf = (v) => String(typeof v === "string" ? v : v?._id || v?.id || "");
const dateOf = (v) => v && !Number.isNaN(new Date(v).getTime()) ? new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "";
function validUrl(v) { if (!v) return true; try { return ["http:", "https:"].includes(new URL(v).protocol); } catch { return false; } }
async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Please log in again.");
  const response = await fetch(`${API}${path}`, { ...options, headers: { Authorization: `Bearer ${token}`, ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.success === false) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}

const css = `
.pr-root{--navy:#142b50;--blue:#2563eb;--muted:#64748b;min-height:100vh;background:#f5f7fb;color:var(--navy);font-family:Inter,ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:14px}
.pr-root *{box-sizing:border-box}.pr-root button,.pr-root input,.pr-root textarea,.pr-root select{font:inherit}.pr-root button{cursor:pointer}.pr-root button:disabled{cursor:not-allowed;opacity:.55}.pr-root button:focus-visible,.pr-root input:focus-visible,.pr-root select:focus-visible,.pr-root textarea:focus-visible{outline:3px solid #bfdbfe;outline-offset:2px}
.pr-header{background:#fff;border-bottom:1px solid #e7edf5}.pr-header-inner{width:100%;padding:18px clamp(20px,4vw,64px);display:flex;justify-content:space-between;align-items:center;gap:16px}.pr-brand{display:flex;align-items:center;gap:13px}.pr-brand-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;background:#eaf1ff;color:#2563eb}.pr-brand strong{display:block;font-size:19px;letter-spacing:-.5px}.pr-brand span{display:block;font-size:12px;color:#7b8ba4;margin-top:3px}.pr-back{display:inline-flex;align-items:center;gap:9px;border:1px solid #dfe7f1;border-radius:10px;padding:10px 15px;background:white;color:#334155;font-weight:650}.pr-back:hover{background:#f8fafc}
.pr-main{width:100%;padding:30px clamp(20px,4vw,64px) 70px}.pr-topline{display:flex;justify-content:space-between;align-items:center;gap:18px;margin-bottom:25px}.pr-topline h1{font-size:clamp(24px,2.5vw,32px);letter-spacing:-.9px;line-height:1.2;margin:0;font-weight:800}.pr-topline p{color:var(--muted);font-size:14px;margin:9px 0 0}.pr-primary{display:inline-flex;align-items:center;justify-content:center;gap:9px;border:0;background:#2563eb;color:#fff;border-radius:11px;padding:13px 19px;font-weight:750;box-shadow:0 5px 14px #2563eb25;white-space:nowrap}.pr-primary:hover{background:#1d4ed8}.pr-secondary{display:inline-flex;align-items:center;justify-content:center;gap:9px;background:#fff;border:1px solid #dce4ef;border-radius:10px;color:#334155;padding:11px 16px;font-weight:650}.pr-secondary:hover{background:#f8fafc}
.pr-shell{background:#fff;border:1px solid #e4eaf3;border-radius:18px;box-shadow:0 6px 24px #19365a08;overflow:hidden}.pr-tabs{display:flex;gap:7px;overflow:auto;border-bottom:1px solid #e9edf4;padding:10px 20px 0}.pr-tab{border:0;border-bottom:3px solid transparent;background:transparent;color:#728198;padding:13px 16px;font-weight:700;white-space:nowrap}.pr-tab:hover{color:#1d4ed8}.pr-tab.active{color:#2563eb;border-bottom-color:#2563eb}.pr-body{padding:25px}.pr-filters{display:flex;gap:13px;margin-bottom:24px}.pr-input,.pr-select,.pr-textarea{width:100%;background:#fff;border:1px solid #dbe3ee;border-radius:11px;padding:13px 15px;color:#1e293b;outline:none;min-height:46px}.pr-input::placeholder,.pr-textarea::placeholder{color:#98a6ba}.pr-input:focus,.pr-select:focus,.pr-textarea:focus{border-color:#60a5fa;box-shadow:0 0 0 3px #dbeafe}.pr-select{max-width:240px}.pr-label{display:block;font-size:13px;font-weight:750;color:#34445d;margin-bottom:9px}.pr-alert{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;border-radius:12px;padding:14px 16px;margin-bottom:20px;font-size:13px;line-height:1.5}.pr-alert.error{background:#fff1f2;border:1px solid #fecdd3;color:#9f1239}.pr-alert.success{background:#effcf5;border:1px solid #bbf7d0;color:#166534}.pr-alert button{border:0;background:transparent;color:inherit;font-weight:750}.pr-alert-message{display:flex;align-items:center;gap:9px}
.pr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.pr-card{background:#fff;border:1px solid #e5eaf2;border-radius:15px;overflow:hidden;box-shadow:0 3px 14px #1e3a5f08;display:flex;flex-direction:column;min-width:0}.pr-card-image{height:175px;background:#eef3fb;display:grid;place-items:center;color:#a4b6d1;overflow:hidden;position:relative}.pr-card-image img{width:100%;height:100%;object-fit:cover}.pr-tag{background:#edf4ff;color:#2563eb;border-radius:30px;padding:7px 11px;font-size:11px;font-weight:750}.pr-card-image .pr-tag{position:absolute;bottom:12px;left:12px;background:#fff;box-shadow:0 2px 8px #0001}.pr-card-inner{padding:21px;display:flex;flex-direction:column;flex:1}.pr-card h3{font-size:18px;letter-spacing:-.35px;line-height:1.4;margin:0 0 9px;overflow-wrap:anywhere}.pr-meta{display:flex;gap:13px;flex-wrap:wrap;color:#7a8aa1;font-size:12px;margin-bottom:13px}.pr-meta span{display:inline-flex;gap:5px;align-items:center}.pr-card-text{font-size:13px;color:#5f7088;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 15px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.pr-tech{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:16px}.pr-tech span{background:#f1f5f9;color:#52647d;border-radius:7px;padding:6px 9px;font-size:11px;font-weight:650}.pr-card-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:auto;padding-top:13px}.pr-card-actions a,.pr-card-actions button{display:inline-flex;align-items:center;justify-content:center;gap:7px;flex:1;min-width:90px;border-radius:9px;padding:10px 12px;font-size:12px;font-weight:700;text-decoration:none}.pr-card-actions a{border:1px solid #dce5f0;background:#f8fafc;color:#334155}.pr-card-actions a.demo{border-color:#2563eb;background:#2563eb;color:white}.pr-owner-actions{display:flex;gap:8px;border-top:1px solid #edf1f6;margin-top:14px;padding-top:14px}.pr-owner-actions button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;border:1px solid #e2e8f0;background:#fff;color:#475569;padding:10px;border-radius:9px;font-weight:650}.pr-owner-actions button.delete{color:#dc2626;border-color:#fee2e2}.pr-owner-actions button:hover{background:#f8fafc}
.pr-empty{min-height:235px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:36px 20px;background:#fbfcfe;border:1px dashed #dce5f1;border-radius:14px}.pr-empty-icon{width:54px;height:54px;border-radius:16px;background:#eaf1ff;display:grid;place-items:center;color:#2563eb}.pr-empty h3{font-size:17px;margin:17px 0 7px}.pr-empty p{color:#75849b;max-width:440px;line-height:1.6;margin:0 0 18px}.pr-loading{display:flex;align-items:center;justify-content:center;gap:10px;min-height:170px;color:#64748b}
.pr-editor{background:#fff;border:1px solid #e4eaf3;border-radius:18px;overflow:hidden;box-shadow:0 8px 26px #1e3a5f0a}.pr-editor-head{display:flex;align-items:center;gap:16px;padding:24px 30px;border-bottom:1px solid #e8edf5}.pr-editor-head h2{font-size:23px;margin:0;letter-spacing:-.5px}.pr-editor-head p{color:#7b8aa0;margin:6px 0 0;font-size:13px}.pr-editor-body{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(240px,.75fr);gap:30px;padding:30px}.pr-editor-form{display:flex;flex-direction:column;gap:23px}.pr-textarea{resize:vertical;min-height:190px;line-height:1.65}.pr-field-help{font-size:12px;color:#94a3b8;margin:8px 0 0}.pr-field-row{display:grid;grid-template-columns:1fr 1fr;gap:18px}.pr-editor-side{background:#f7f9fd;border:1px solid #e9edf5;border-radius:14px;padding:22px;align-self:start}.pr-editor-side h3{font-size:16px;margin:0 0 12px}.pr-editor-side p{color:#64748b;line-height:1.7;font-size:13px;margin:0}.pr-editor-side ul{color:#64748b;font-size:13px;line-height:2;padding-left:18px}.pr-preview{width:100%;max-height:240px;object-fit:contain;border-radius:11px;margin-top:14px;background:#fff}.pr-editor-footer{display:flex;justify-content:flex-end;gap:12px;padding:20px 30px;border-top:1px solid #e8edf5;background:#fcfdff}
@media(max-width:1100px){.pr-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:950px){.pr-editor-body{grid-template-columns:1fr}.pr-editor-side{display:none}}@media(max-width:620px){.pr-header-inner{padding:14px 16px}.pr-main{padding:22px 15px 45px}.pr-brand span{display:none}.pr-brand strong{font-size:17px}.pr-topline{align-items:flex-start;flex-direction:column}.pr-topline .pr-primary{width:100%}.pr-body{padding:15px}.pr-filters{flex-direction:column}.pr-select{max-width:none}.pr-tabs{padding-left:10px}.pr-tab{padding:12px}.pr-grid{grid-template-columns:1fr}.pr-card-inner{padding:16px}.pr-editor-head,.pr-editor-body,.pr-editor-footer{padding:18px}.pr-field-row{grid-template-columns:1fr}.pr-editor-footer button{flex:1}}
`;

function ProjectCard({ project, mine, busy, onEdit, onDelete }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [project.imageUrl]);
  return <article className="pr-card">
    <div className="pr-card-image">{project.imageUrl && validUrl(project.imageUrl) && !failed ? <img src={project.imageUrl} alt={project.title} loading="lazy" onError={() => setFailed(true)} /> : <FolderKanban size={39}/>}<span className="pr-tag">{project.category || "Other"}</span></div>
    <div className="pr-card-inner"><h3>{project.title}</h3><div className="pr-meta"><span><UserRound size={14}/>{project.owner?.name || "Member"}</span>{project.createdAt && <span><CalendarDays size={14}/>{dateOf(project.createdAt)}</span>}</div><p className="pr-card-text">{project.description}</p>
      {Array.isArray(project.technologies) && project.technologies.length > 0 && <div className="pr-tech">{project.technologies.slice(0, 6).map((tech, i) => <span key={`${tech}-${i}`}>{tech}</span>)}</div>}
      {(validUrl(project.githubUrl) && project.githubUrl || validUrl(project.liveUrl) && project.liveUrl) && <div className="pr-card-actions">{project.githubUrl && validUrl(project.githubUrl) && <a href={project.githubUrl} target="_blank" rel="noopener noreferrer"><Code2 size={15}/>GitHub</a>}{project.liveUrl && validUrl(project.liveUrl) && <a className="demo" href={project.liveUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={15}/>Live Demo</a>}</div>}
      {mine && <div className="pr-owner-actions"><button disabled={busy} onClick={() => onEdit(project)}><Pencil size={15}/>Edit</button><button className="delete" disabled={busy} onClick={() => onDelete(project)}><Trash2 size={15}/>Delete</button></div>}
    </div>
  </article>;
}

export default function Projects() {
  const navigate = useNavigate();
  const reqNumber = useRef(0);
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tab, setTab] = useState("explore");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editor, setEditor] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ ...BLANK });
  const [formError, setFormError] = useState("");
  const userId = idOf(user);
  const change = (key, value) => setForm((v) => ({ ...v, [key]: value }));
  const loadProjects = async (t = tab, s = search, c = category) => {
    let endpoint = t === "mine" ? "/api/projects/mine" : "/api/projects";
    if (t === "explore") { const params = new URLSearchParams(); if (s.trim()) params.set("search", s.trim()); if (c) params.set("category", c); if (params.toString()) endpoint += `?${params}`; }
    const data = await request(endpoint);
    return Array.isArray(data.projects) ? data.projects : [];
  };
  useEffect(() => {
    if (!localStorage.getItem("token")) { navigate("/login", { replace: true }); return; }
    let active = true;
    request("/api/auth/me").then((d) => { if (active) setUser(d.user || d.data?.user || d.data || d); }).catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [navigate]);
  useEffect(() => {
    let active = true; const number = ++reqNumber.current;
    const timer = setTimeout(async () => { setLoading(true); try { const list = await loadProjects(tab, search, category); if (active && number === reqNumber.current) { setProjects(list); setError(""); } } catch (e) { if (active && number === reqNumber.current) { setError(e.message); setProjects([]); } } finally { if (active && number === reqNumber.current) setLoading(false); } }, tab === "explore" ? 300 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [tab, search, category]);
  const startCreate = () => { setEditing(null); setForm({ ...BLANK }); setFormError(""); setEditor(true); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const startEdit = (project) => { setEditing(project); setForm({ title: project.title || "", description: project.description || "", category: project.category || "Other", technologies: Array.isArray(project.technologies) ? project.technologies.join(", ") : "", githubUrl: project.githubUrl || "", liveUrl: project.liveUrl || "", imageUrl: project.imageUrl || "" }); setFormError(""); setEditor(true); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const closeEditor = () => { if (busy) return; setEditor(false); setEditing(null); setFormError(""); };
  const save = async (e) => {
    e.preventDefault(); if (busy) return;
    setFormError(""); setSuccess("");
    const payload = { title: form.title.trim(), description: form.description.trim(), category: form.category, technologies: form.technologies.split(",").map((v) => v.trim()).filter(Boolean), githubUrl: form.githubUrl.trim(), liveUrl: form.liveUrl.trim(), imageUrl: form.imageUrl.trim() };
    if (!payload.title || !payload.description) { setFormError("Project title and description are required."); return; }
    if ([payload.githubUrl, payload.liveUrl, payload.imageUrl].some((v) => v && !validUrl(v))) { setFormError("Please enter valid http:// or https:// URLs."); return; }
    setBusy(true);
    try {
      await request(editing ? `/api/projects/${editing._id}` : "/api/projects", { method: editing ? "PUT" : "POST", body: JSON.stringify(payload) });
      setEditor(false); setEditing(null); setForm({ ...BLANK }); setSuccess(editing ? "Project updated successfully." : "Project published successfully.");
      setTab("explore"); setSearch(""); setCategory("");
      try { setProjects(await loadProjects("explore", "", "")); } catch (e2) { setError(e2.message); }
    } catch (e2) { setFormError(e2.message); } finally { setBusy(false); }
  };
  const remove = async (project) => {
    if (busy || !window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return;
    setBusy(true); setError(""); setSuccess("");
    try { await request(`/api/projects/${project._id}`, { method: "DELETE" }); setProjects((v) => v.filter((p) => p._id !== project._id)); setSuccess("Project deleted successfully."); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <div className="pr-root"><style>{css}</style>
    <header className="pr-header"><div className="pr-header-inner"><div className="pr-brand"><div className="pr-brand-icon"><FolderKanban size={23}/></div><div><strong>Projects</strong><span>NextGen Meetup community</span></div></div><button type="button" className="pr-back" onClick={() => navigate("/dashboard")}><ArrowLeft size={16}/>Dashboard</button></div></header>
    <main className="pr-main">
      {!editor ? <>
        <div className="pr-topline"><div><h1>Discover Projects</h1><p>Explore ideas, showcase your work and connect with creators.</p></div><button type="button" className="pr-primary" onClick={startCreate}><Plus size={18}/>Add Project</button></div>
        {error && <div role="alert" className="pr-alert error"><span className="pr-alert-message"><AlertCircle size={17}/>{error}</span><button onClick={() => setError("")}>Dismiss</button></div>}
        {success && <div role="status" className="pr-alert success"><span className="pr-alert-message"><CheckCircle2 size={17}/>{success}</span><button onClick={() => setSuccess("")}>Dismiss</button></div>}
        <section className="pr-shell"><div className="pr-tabs"><button className={`pr-tab ${tab === "explore" ? "active" : ""}`} onClick={() => setTab("explore")}>Explore</button><button className={`pr-tab ${tab === "mine" ? "active" : ""}`} onClick={() => setTab("mine")}>My Projects</button></div>
          <div className="pr-body">{tab === "explore" && <div className="pr-filters"><input className="pr-input" style={{flex:1,minWidth:0}} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search projects..." aria-label="Search projects"/><select className="pr-select" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Project category"><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>{(search || category) && <button className="pr-secondary" onClick={() => {setSearch("");setCategory("");}}>Clear</button>}</div>}
            {loading ? <div className="pr-loading"><LoaderCircle size={20} className="animate-spin"/>Loading projects...</div> : projects.length ? <div className="pr-grid">{projects.map((p) => <ProjectCard key={p._id} project={p} mine={Boolean(userId && idOf(p.owner) === userId) || tab === "mine"} busy={busy} onEdit={startEdit} onDelete={remove}/>)}</div> : <div className="pr-empty"><div className="pr-empty-icon"><FolderKanban size={26}/></div><h3>No projects found</h3><p>{tab === "mine" ? "You haven't shared a project yet." : search || category ? "Try another search or category." : "Projects shared by the community will appear here."}</p>{tab === "mine" && <button className="pr-primary" onClick={startCreate}><Plus size={16}/>Add Project</button>}</div>}
          </div></section>
      </> : <>
        <div className="pr-topline"><div><h1>{editing ? "Edit Project" : "Create a Project"}</h1><p>{editing ? "Update your project details." : "Showcase your work to the NextGen Meetup community."}</p></div><button className="pr-secondary" disabled={busy} onClick={closeEditor}><ArrowLeft size={16}/>Back to Projects</button></div>
        <section className="pr-editor"><div className="pr-editor-head"><div className="pr-brand-icon"><FolderKanban size={23}/></div><div><h2>{editing ? "Update project details" : "Project details"}</h2><p>Fields marked * are required.</p></div></div>
          <form onSubmit={save}>
            <div className="pr-editor-body"><div className="pr-editor-form">
              <div className="pr-field-row"><label><span className="pr-label">Project Title *</span><input className="pr-input" required maxLength={150} value={form.title} onChange={(e) => change("title",e.target.value)} placeholder="e.g. Smart Campus Portal"/></label><label><span className="pr-label">Category</span><select className="pr-input" value={form.category} onChange={(e) => change("category",e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label></div>
              <label><span className="pr-label">Description *</span><textarea className="pr-textarea" required maxLength={5000} value={form.description} onChange={(e) => change("description",e.target.value)} placeholder="What does your project do? What problem does it solve?"/></label>
              <label><span className="pr-label">Technologies Used</span><input className="pr-input" value={form.technologies} onChange={(e) => change("technologies",e.target.value)} placeholder="React, Node.js, MongoDB"/><p className="pr-field-help">Separate technologies with commas.</p></label>
              <div className="pr-field-row"><label><span className="pr-label">GitHub Repository URL</span><input className="pr-input" type="url" value={form.githubUrl} onChange={(e) => change("githubUrl",e.target.value)} placeholder="https://github.com/..."/></label><label><span className="pr-label">Live Demo URL</span><input className="pr-input" type="url" value={form.liveUrl} onChange={(e) => change("liveUrl",e.target.value)} placeholder="https://your-project.com"/></label></div>
              <label><span className="pr-label">Cover Image URL (optional)</span><input className="pr-input" type="url" value={form.imageUrl} onChange={(e) => change("imageUrl",e.target.value)} placeholder="https://example.com/project.jpg"/></label>
              {formError && <div className="pr-alert error" role="alert"><span className="pr-alert-message"><AlertCircle size={17}/>{formError}</span></div>}
            </div><aside className="pr-editor-side"><div className="pr-brand-icon" style={{marginBottom:16}}><ImageIcon size={23}/></div><h3>Project Preview</h3><p>Give your project a clear title, explain its purpose and include a repository or live demo so others can explore it.</p>{form.imageUrl && validUrl(form.imageUrl) && <img className="pr-preview" src={form.imageUrl} alt="Project cover preview" onError={(e) => {e.currentTarget.style.display="none";}} key={form.imageUrl}/>}<ul><li>Use a descriptive title</li><li>Highlight your tech stack</li><li>Share working links</li><li>Keep the description concise</li></ul></aside></div>
            <div className="pr-editor-footer"><button type="button" className="pr-secondary" disabled={busy} onClick={closeEditor}>Cancel</button><button type="submit" className="pr-primary" disabled={busy}>{busy && <LoaderCircle size={17} className="animate-spin"/>}{busy ? "Saving..." : editing ? "Save Changes" : "Publish Project"}</button></div>
          </form></section>
      </>}
    </main>
  </div>;
}
