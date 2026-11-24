import React, { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import {
  GraduationCap, ArrowRight, Users, BriefcaseBusiness, FolderKanban,
  CalendarDays, CheckCircle2, ChevronRight, LayoutDashboard, Network,
  MessageSquareText, FileText, LockKeyhole, UserRoundPlus, LogIn, X,
} from "lucide-react";

const networkItems = [
  { icon: Users, title: "Student & Alumni Network", description: "Build meaningful connections" },
  { icon: BriefcaseBusiness, title: "Jobs & Internships", description: "Discover career opportunities" },
  { icon: FolderKanban, title: "Collaborative Projects", description: "Learn and build together" },
  { icon: CalendarDays, title: "Campus Events", description: "Stay connected with your campus" },
];

const features = [
  { icon: Users, title: "Student & Alumni Networking", description: "Connect with students, alumni and professionals to build meaningful relationships." },
  { icon: BriefcaseBusiness, title: "Jobs & Internships", description: "Explore internships, job openings and career opportunities relevant to your interests." },
  { icon: FolderKanban, title: "Project Collaboration", description: "Find teammates, share innovative ideas and collaborate on real-world projects." },
  { icon: CalendarDays, title: "Campus Events", description: "Stay updated with college events, workshops, seminars and professional meetups." },
  { icon: MessageSquareText, title: "Community Discussions", description: "Share knowledge, exchange ideas and participate in meaningful campus discussions." },
  { icon: FileText, title: "Professional Profile & CV", description: "Showcase your achievements, skills and experience through your professional profile." },
];

const primary = "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 !px-6 !py-3 text-sm font-semibold text-white transition hover:bg-blue-700";
const secondary = "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white !px-6 !py-3 text-sm font-semibold text-[#142b50] transition hover:bg-blue-50";

export default function Landing() {
  const dialogRef = useRef(null);

  // Always ask landing-page visitors to register or sign in.
  // Do not grant access based only on a locally stored token.
  function openAlumniPopup() {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }

  function closeAlumniPopup() {
    dialogRef.current?.close();
  }

  useEffect(() => {
    const dialog = dialogRef.current;
    return () => { if (dialog?.open) dialog.close(); };
  }, []);

  return (
    <div className="min-h-screen w-full bg-white font-sans text-[#142b50] [color-scheme:light]">
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <nav className="flex min-h-[80px] w-full flex-wrap items-center justify-between gap-4 !px-5 !py-4 sm:!px-8 lg:!px-14">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600 text-white"><GraduationCap size={26} /></div>
            <div><h1 className="text-xl font-bold tracking-tight text-[#142b50]">NextGen Meetup</h1><p className="!mt-0.5 text-xs text-slate-500">Student &amp; Alumni Network</p></div>
          </NavLink>
          <div className="flex flex-wrap items-center gap-4 sm:gap-7">
            <button type="button" onClick={openAlumniPopup} className="cursor-pointer border-0 bg-transparent text-sm font-medium text-slate-600 hover:text-blue-600">Alumni</button>
            <NavLink to="/login" className="text-sm font-medium text-slate-700 hover:text-blue-600">Login</NavLink>
            <NavLink to="/register" className={`${primary} min-h-[42px]`}>Register <ArrowRight size={15} /></NavLink>
          </div>
        </nav>
      </header>
      <main>
        <section className="w-full border-b border-slate-200 bg-[#f5f8ff]">
          <div className="mx-auto grid min-h-[590px] w-full max-w-[1600px] items-center gap-12 !px-6 !py-16 sm:!px-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:!px-14 lg:!py-20">
            <div>
              <div className="!mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 !px-4 !py-2 text-xs font-semibold tracking-wide text-blue-700"><Network size={15} /> YOUR CAMPUS. YOUR NETWORK.</div>
              <h2 className="text-4xl font-bold leading-[1.2] tracking-tight text-[#142b50] sm:text-5xl lg:text-6xl">Build connections.<span className="!mt-2 block text-blue-600">Create opportunities.</span></h2>
              <p className="!mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">NextGen Meetup brings students and alumni together on a single platform. Build your professional network, discover career opportunities, collaborate on projects and grow together.</p>
              <div className="!mt-8 flex flex-wrap items-center gap-3">
                <NavLink to="/register" className={`${primary} min-h-[50px]`}>Get Started <ArrowRight size={18} /></NavLink>
                <button type="button" onClick={openAlumniPopup} className={`${secondary} min-h-[50px] cursor-pointer`}>Explore Alumni <Users size={17} /></button>
              </div>
              <div className="!mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-500">
                {["Connect", "Collaborate", "Succeed"].map(value => <span key={value} className="flex items-center gap-2"><CheckCircle2 size={16} className="text-blue-600" />{value}</span>)}
              </div>
            </div>
            <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/50">
              <div className="flex items-center gap-3 border-b border-slate-200 !px-6 !py-5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600"><LayoutDashboard size={23} /></div>
                <div><h3 className="text-base font-semibold text-[#142b50]">Your Campus Network</h3><p className="!mt-1 text-xs text-slate-500">Everything you need to grow professionally.</p></div>
              </div>
              <div className="grid gap-3 !p-5 sm:!p-6">
                {networkItems.map(({ icon: Icon, title, description }) => (
                  <div key={title} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white !p-4 transition hover:border-blue-200 hover:bg-blue-50/30">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon size={23} /></div>
                    <div className="min-w-0 flex-1"><h4 className="text-sm font-semibold text-[#142b50]">{title}</h4><p className="!mt-1 text-xs leading-5 text-slate-500">{description}</p></div>
                    <ChevronRight size={17} className="shrink-0 text-slate-400" />
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 !px-6 !py-4 text-center"><p className="text-xs font-medium text-slate-500">One community. Endless possibilities.</p></div>
            </div>
          </div>
        </section>
        <section id="features" className="w-full bg-white !px-6 !py-16 sm:!px-10 lg:!px-14 lg:!py-20">
          <div className="mx-auto max-w-[1600px]">
            <div className="!mb-10 text-center"><p className="!mb-3 text-xs font-semibold uppercase tracking-widest text-blue-600">Platform Features</p><h2 className="text-3xl font-bold tracking-tight text-[#142b50] sm:text-4xl">Everything you need to grow</h2><p className="!mt-4 text-sm leading-7 text-slate-500 sm:text-base">One platform for your college journey and professional development.</p></div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }) => <article key={title} className="rounded-xl border border-slate-200 bg-white !p-6 transition hover:border-blue-200 hover:shadow-md"><div className="!mb-5 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><Icon size={24} /></div><h3 className="text-lg font-semibold text-[#142b50]">{title}</h3><p className="!mt-3 text-sm leading-7 text-slate-500">{description}</p></article>)}
            </div>
          </div>
        </section>
        <section className="w-full border-y border-slate-200 bg-[#f5f7fb] !px-6 !py-14 sm:!px-10 lg:!px-14">
          <div className="mx-auto flex max-w-[1600px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-center"><div className="max-w-3xl"><p className="!mb-3 text-xs font-semibold uppercase tracking-widest text-blue-600">About NextGen Meetup</p><h2 className="text-3xl font-bold tracking-tight text-[#142b50]">Connecting campuses. Building careers.</h2><p className="!mt-4 text-base leading-8 text-slate-600">NextGen Meetup is a college professional networking platform designed to bridge the gap between students and alumni. Our goal is to make networking, collaboration and career development accessible through one unified campus community.</p></div><NavLink to="/register" className={`${primary} shrink-0`}>Join Our Community <ArrowRight size={17} /></NavLink></div>
        </section>
        <section className="w-full bg-[#142b50] !px-6 !py-14 text-center sm:!py-16">
          <GraduationCap size={40} className="mx-auto !mb-5 text-blue-300" /><h2 className="text-3xl font-bold text-white sm:text-4xl">Start building your future today.</h2><p className="mx-auto !mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">Join NextGen Meetup and become part of a community that learns, connects and succeeds together.</p><div className="!mt-7 flex flex-wrap justify-center gap-3"><NavLink to="/register" className={primary}>Create an Account <ArrowRight size={17} /></NavLink><NavLink to="/login" className="inline-flex items-center justify-center rounded-lg border border-white/30 !px-6 !py-3 text-sm font-medium text-white hover:bg-white/10">Login</NavLink></div>
        </section>
      </main>
      <footer className="w-full border-t border-slate-200 bg-white !px-6 !py-6 sm:!px-10 lg:!px-14">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left"><div className="flex items-center gap-2"><GraduationCap size={23} className="text-blue-600" /><span className="text-sm font-bold text-[#142b50]">NextGen Meetup</span></div><p className="text-xs text-slate-500">© {new Date().getFullYear()} NextGen Meetup. All rights reserved.</p><div className="flex items-center gap-5"><button type="button" onClick={openAlumniPopup} className="cursor-pointer border-0 bg-transparent text-xs text-slate-500 hover:text-blue-600">Alumni</button><NavLink to="/login" className="text-xs text-slate-500 hover:text-blue-600">Login</NavLink><NavLink to="/register" className="text-xs text-slate-500 hover:text-blue-600">Register</NavLink></div></div>
      </footer>

      {/* Alumni authentication popup: native dialog supports Escape and focus trapping. */}
      <dialog
        ref={dialogRef}
        aria-labelledby="alumni-popup-title"
        aria-describedby="alumni-popup-description"
        onClick={event => { if (event.target === event.currentTarget) closeAlumniPopup(); }}
        className="fixed inset-0 !m-auto w-[calc(100%-2rem)] max-w-[440px] max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white !p-0 text-[#142b50] shadow-2xl backdrop:bg-slate-950/60"
      >
        <div className="relative flex flex-col items-center gap-4 !p-6 text-center sm:!p-8">
          <button type="button" autoFocus onClick={closeAlumniPopup} aria-label="Close popup" className="absolute right-4 top-4 cursor-pointer rounded-md !p-2 text-slate-500 hover:bg-slate-100"><X size={20} /></button>
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-blue-600"><LockKeyhole size={30} /></div>
          <h2 id="alumni-popup-title" className="text-2xl font-bold text-[#142b50]">Join Our Alumni Network</h2>
          <p id="alumni-popup-description" className="text-sm leading-6 text-slate-600">Please register or log in to explore the Alumni Directory and connect with our community.</p>
          <div className="grid w-full gap-3 !mt-2">
            <NavLink to="/register" onClick={closeAlumniPopup} className={`${primary} min-h-[48px] w-full`}><UserRoundPlus size={18} /> New User? Register Now</NavLink>
            <NavLink to="/login" onClick={closeAlumniPopup} className={`${secondary} min-h-[48px] w-full`}><LogIn size={18} /> Already have an account? Login</NavLink>
          </div>
          <button type="button" onClick={closeAlumniPopup} className="cursor-pointer !px-3 !py-2 text-sm text-slate-500 hover:text-slate-800">Cancel</button>
        </div>
      </dialog>
    </div>
  );
}
