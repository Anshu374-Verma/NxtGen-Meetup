import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, GraduationCap } from "lucide-react";

const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500";

export function UtilityLayout({ title, subtitle, icon: Icon, actions, children }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="flex w-full flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-7 lg:px-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600 text-white"><GraduationCap size={23}/></div>
          <div className="min-w-0">
            <strong className="block text-lg font-extrabold">NextGen Meetup</strong>
            <span className="text-xs text-slate-500 dark:text-slate-400">Student &amp; Alumni Network</span>
          </div>
        </div>
        <button type="button" onClick={() => navigate("/dashboard")}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800">
          <ArrowLeft size={16}/> Dashboard
        </button>
      </header>
      <main className="w-full px-4 py-7 sm:px-7 lg:px-10">
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-blue-600 dark:text-blue-400">
              <Icon size={19}/> <span className="text-xs font-bold uppercase tracking-wider">Campus Tools</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          {actions}
        </div>
        {children}
      </main>
    </div>
  );
}

export function Card({ title, icon: Icon, action, children, className = "" }) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 ${className}`}>
      {title && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-700">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            {Icon && <Icon size={18} className="text-blue-600 dark:text-blue-400"/>} {title}
          </h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Button({ children, primary = false, className = "", ...props }) {
  return (
    <button type="button" {...props}
      className={`${primary
        ? "border-blue-600 bg-blue-600 text-white hover:bg-blue-700"
        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      } inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${className}`}>
      {children}
    </button>
  );
}

export function InputField({ label, multiline = false, ...props }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-xs font-bold">{label}</span>
      {multiline ? <textarea {...props} className={`${inputClass} min-h-28`}/> : <input {...props} className={`${inputClass} min-h-11`}/>}
    </label>
  );
}

export function Alert({ error, success }) {
  if (!error && !success) return null;
  return (
    <div role="status" className={`mb-5 rounded-xl border px-4 py-3 text-sm ${error
      ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200"
      : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"}`}>
      {error || success}
    </div>
  );
}
