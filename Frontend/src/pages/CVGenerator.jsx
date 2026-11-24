
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  FolderGit2,
  GraduationCap,
  LockKeyhole,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
  Wrench,
  X,
} from "lucide-react";

// ======================================
// API CONFIG
// ======================================

const API = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
)
  .replace(/\/$/, "")
  .replace(/\/api$/, "");

const REQUIRED = 70;

const arr = (value) =>
  Array.isArray(value) ? value : [];

const has = (value) =>
  String(value ?? "").trim().length > 0;

const clean = (value) =>
  String(value ?? "").trim();

const list = (value) =>
  arr(value).filter(has);

const extract = (data, key) =>
  arr(
    data?.[key] ||
    data?.data?.[key] ||
    data?.data ||
    data
  );

// ======================================
// EMPTY RESUME
// ======================================

const emptyResume = () => ({
  resumeTitle: "My Resume",
  template: "classic",

  personalDetails: {
    fullName: "",
    email: "",
    phone: "",
    address: "",
    linkedin: "",
    github: "",
    portfolio: "",
  },

  professionalSummary: "",
  education: [],
  experience: [],
  projects: [],

  skills: {
    technical: [],
    soft: [],
  },

  certifications: [],
  achievements: [],
  languages: [],
});

const emptyEducation = () => ({
  institution: "",
  degree: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: "",
  grade: "",
  description: "",
});

const emptyExperience = () => ({
  company: "",
  position: "",
  location: "",
  startDate: "",
  endDate: "",
  currentlyWorking: false,
  description: "",
});

const emptyProject = () => ({
  title: "",
  description: "",
  technologies: [],
  projectUrl: "",
  githubUrl: "",
});

const emptyCertification = () => ({
  name: "",
  issuer: "",
  date: "",
  credentialUrl: "",
});

// ======================================
// NORMALIZE RESUME
// ======================================

function normalize(value = {}) {
  const blank = emptyResume();

  return {
    ...blank,
    ...value,

    personalDetails: {
      ...blank.personalDetails,
      ...(value.personalDetails || {}),
    },

    education: arr(value.education),
    experience: arr(value.experience),
    projects: arr(value.projects),

    skills: {
      technical: arr(value.skills?.technical),
      soft: arr(value.skills?.soft),
    },

    certifications: arr(value.certifications),
    achievements: arr(value.achievements),
    languages: arr(value.languages),
  };
}

// ======================================
// API REQUEST
// ======================================

async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  const response = await fetch(
    `${API}${path}`,
    {
      ...options,

      headers: {
        Authorization: `Bearer ${token}`,

        ...(options.body
          ? {
              "Content-Type":
                "application/json",
            }
          : {}),

        ...(options.headers || {}),
      },
    }
  );

  const data = await response
    .json()
    .catch(() => ({}));

  if (
    !response.ok ||
    data.success === false
  ) {
    throw new Error(
      data.message ||
        `Request failed (${response.status})`
    );
  }

  return data;
}

// ======================================
// PROFILE DATA
// ======================================

function getProfileData(data) {
  return {
    user:
      data?.user ||
      data?.profile ||
      data?.data?.user ||
      {},

    academic:
      data?.academicIdentity ||
      data?.academic ||
      data?.data?.academicIdentity ||
      {},
  };
}

// ======================================
// SAME PROFILE COMPLETION RULE
// ======================================

function getCompletion(data, projects) {
  if (!data) return [];

  const { user, academic } =
    getProfileData(data);

  return [
    {
      label: "Full name",
      points: 20,
      done: has(user.name),
    },

    {
      label: "Professional headline",
      points: 15,
      done: has(user.headline),
    },

    {
      label: "College",
      points: 15,
      done: has(
        academic.college ||
          user.college
      ),
    },

    {
      label: "About / bio",
      points: 15,
      done: has(user.about),
    },

    {
      label: "Education details",
      points: 10,

      done: [
        academic.university ||
          user.university,

        academic.department ||
          user.department,

        academic.batchYear ||
          user.batchYear,
      ].some(has),
    },

    {
      label: "At least 5 skills",
      points: 10,
      done:
        list(user.skills).length >= 5,
    },

    {
      label: "At least 1 project",
      points: 10,

      done: arr(projects).some(
        (project) =>
          has(project?.title)
      ),
    },

    {
      label: "Profile photo",
      points: 5,

      done: has(
        user.profileImage ||
          user.avatar
      ),
    },
  ];
}

// ======================================
// GENERATE CV FROM PROFILE
// ======================================

function resumeFromProfile(
  data,
  projects,
  achievements
) {
  const { user, academic } =
    getProfileData(data);

  const college =
    academic.college ||
    user.college ||
    "";

  return normalize({
    resumeTitle: `${
      user.name || "My"
    } Resume`,

    template: "classic",

    personalDetails: {
      fullName: user.name || "",
      email: user.email || "",
      phone: user.mobile || "",
      address: user.location || "",

      linkedin: user.linkedin || "",
      github: user.github || "",
      portfolio: user.portfolio || "",
    },

    professionalSummary:
      user.about ||
      user.headline ||
      "",

    education: has(college)
      ? [
          {
            institution: college,
            degree: "",

            fieldOfStudy:
              academic.department ||
              user.department ||
              "",

            startDate: "",

            endDate:
              academic.batchYear ||
              user.batchYear
                ? String(
                    academic.batchYear ||
                      user.batchYear
                  )
                : "",

            grade: "",

            description:
              academic.university ||
              user.university ||
              "",
          },
        ]
      : [],

    projects: arr(projects)
      .filter((project) =>
        has(project.title)
      )
      .map((project) => ({
        title: project.title || "",

        description:
          project.description || "",

        technologies: arr(
          project.technologies
        ),

        projectUrl:
          project.projectUrl ||
          project.liveUrl ||
          "",

        githubUrl:
          project.githubUrl || "",
      })),

    skills: {
      technical: list(user.skills),
      soft: [],
    },

    achievements: arr(
      achievements
    )
      .map((item) => item.title)
      .filter(has),
  });
}

// ======================================
// PDF GENERATION
// ======================================

function exportPDF(resume) {
  const pdf = new jsPDF({
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const accent =
    resume.template === "modern"
      ? [37, 99, 235]
      : resume.template === "minimal"
        ? [51, 65, 85]
        : [20, 43, 80];

  const dark = [30, 41, 59];
  const muted = [100, 116, 139];

  const left = 18;
  const width = 174;

  let y = 19;

  const space = (height = 7) => {
    if (y + height > 277) {
      pdf.addPage();
      y = 19;
    }
  };

  const write = (
    value,
    opts = {}
  ) => {
    if (!has(value)) return;

    const {
      size = 9.5,
      bold = false,
      color = dark,
      after = 2,
    } = opts;

    pdf.setFont(
      "helvetica",
      bold ? "bold" : "normal"
    );

    pdf.setFontSize(size);
    pdf.setTextColor(...color);

    clean(value)
      .split(/\r?\n/)
      .forEach((part) => {
        pdf
          .splitTextToSize(
            part || " ",
            width
          )
          .forEach((line) => {
            space(5.5);

            pdf.text(
              line,
              left,
              y
            );

            y += 5.5;
          });
      });

    y += after;
  };

  const heading = (title) => {
    space(16);
    y += 4;

    pdf.setFont(
      "helvetica",
      "bold"
    );

    pdf.setFontSize(10.5);
    pdf.setTextColor(...accent);

    pdf.text(
      title.toUpperCase(),
      left,
      y
    );

    y += 2.5;

    pdf.setDrawColor(...accent);

    pdf.line(
      left,
      y,
      210 - left,
      y
    );

    y += 6;
  };

  const dates = (a, b) =>
    [a, b]
      .filter(has)
      .join(" - ");

  const p = resume.personalDetails;

  write(
    p.fullName || "Your Name",
    {
      size: 21,
      bold: true,
      color: accent,
      after: 4,
    }
  );

  write(
    [
      p.email,
      p.phone,
      p.address,
    ]
      .filter(has)
      .join(" | "),
    {
      size: 9,
      color: muted,
    }
  );

  [
    p.linkedin,
    p.github,
    p.portfolio,
  ]
    .filter(has)
    .forEach((value) =>
      write(value, {
        size: 8,
        color: muted,
        after: 1,
      })
    );

  if (
    has(
      resume.professionalSummary
    )
  ) {
    heading(
      "Professional Summary"
    );

    write(
      resume.professionalSummary
    );
  }

  if (resume.education.length) {
    heading("Education");

    resume.education.forEach(
      (item) => {
        write(
          [
            item.degree,
            item.fieldOfStudy,
          ]
            .filter(has)
            .join(" - ") ||
            item.institution,
          {
            bold: true,
            after: 1,
          }
        );

        write(
          [
            item.institution,
            dates(
              item.startDate,
              item.endDate
            ),
          ]
            .filter(has)
            .join(" | "),
          {
            size: 8.5,
            color: muted,
          }
        );

        if (has(item.grade)) {
          write(
            `Grade: ${item.grade}`
          );
        }

        write(
          item.description
        );
      }
    );
  }

  if (resume.experience.length) {
    heading("Experience");

    resume.experience.forEach(
      (item) => {
        write(
          item.position ||
            item.company,
          {
            bold: true,
            after: 1,
          }
        );

        write(
          [
            item.company,
            item.location,

            dates(
              item.startDate,

              item.currentlyWorking
                ? "Present"
                : item.endDate
            ),
          ]
            .filter(has)
            .join(" | "),
          {
            size: 8.5,
            color: muted,
          }
        );

        write(
          item.description
        );
      }
    );
  }

  if (resume.projects.length) {
    heading("Projects");

    resume.projects.forEach(
      (item) => {
        write(
          item.title,
          {
            bold: true,
            after: 1,
          }
        );

        write(
          item.description
        );

        if (
          arr(
            item.technologies
          ).length
        ) {
          write(
            `Technologies: ${item.technologies.join(
              ", "
            )}`
          );
        }

        if (
          has(item.projectUrl)
        ) {
          write(
            item.projectUrl,
            {
              size: 8.5,
              color: muted,
            }
          );
        }

        if (
          has(item.githubUrl)
        ) {
          write(
            item.githubUrl,
            {
              size: 8.5,
              color: muted,
            }
          );
        }
      }
    );
  }

  if (
    resume.skills.technical
      .length ||
    resume.skills.soft.length
  ) {
    heading("Skills");

    if (
      resume.skills.technical
        .length
    ) {
      write(
        `Technical: ${resume.skills.technical.join(
          ", "
        )}`
      );
    }

    if (
      resume.skills.soft.length
    ) {
      write(
        `Soft: ${resume.skills.soft.join(
          ", "
        )}`
      );
    }
  }

  if (
    resume.certifications.length
  ) {
    heading(
      "Certifications"
    );

    resume.certifications.forEach(
      (item) => {
        write(
          item.name,
          {
            bold: true,
            after: 1,
          }
        );

        write(
          [
            item.issuer,
            item.date,
          ]
            .filter(has)
            .join(" | "),
          {
            size: 8.5,
            color: muted,
          }
        );

        write(
          item.credentialUrl
        );
      }
    );
  }

  if (
    resume.achievements.length
  ) {
    heading(
      "Achievements"
    );

    resume.achievements.forEach(
      (item) =>
        write(
          `- ${item}`,
          {
            after: 1,
          }
        )
    );
  }

  if (
    resume.languages.length
  ) {
    heading("Languages");

    write(
      resume.languages.join(
        ", "
      )
    );
  }

  const pages =
    pdf.getNumberOfPages();

  for (
    let page = 1;
    page <= pages;
    page++
  ) {
    pdf.setPage(page);
    pdf.setFontSize(8);

    pdf.setTextColor(
      ...muted
    );

    pdf.text(
      `${page} / ${pages}`,
      192,
      288,
      {
        align: "right",
      }
    );
  }

  const filename = (
    p.fullName ||
    resume.resumeTitle ||
    "Resume"
  )
    .replace(
      /[^a-z0-9_-]/gi,
      "_"
    )
    .slice(0, 60);

  pdf.save(
    `${filename}_CV.pdf`
  );
}

// ======================================
// CAMPUS BUZZ DESIGN
// ======================================

const css = `
.ngcv {
  --navy: #142b50;
  --blue: #2563eb;
  --muted: #64748b;

  position: relative;
  width: 100vw;
  max-width: 100vw;
  min-height: 100vh;
  margin-left: calc(50% - 50vw);

  background: #f5f7fb;
  color: var(--navy);

  font: 14px Inter, system-ui, sans-serif;
  overflow-x: clip;
}

.ngcv * {
  box-sizing: border-box;
}

.ngcv button,
.ngcv input,
.ngcv textarea,
.ngcv select {
  font: inherit;
}

.ngcv button {
  cursor: pointer;
}

.ngcv button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ngcv h1,
.ngcv h2,
.ngcv h3,
.ngcv p {
  margin-top: 0;
}

.ngcv-header {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;

  padding: 18px clamp(16px, 3vw, 48px);

  background: #fff;
  border-bottom: 1px solid #e3eaf3;
}

.ngcv-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.ngcv-logo {
  width: 44px;
  height: 44px;

  display: grid;
  place-items: center;

  background: #2563eb;
  color: #fff;
  border-radius: 12px;
}

.ngcv-brand strong {
  font-size: 19px;
  display: block;
}

.ngcv-brand small {
  font-size: 12px;
  color: #64748b;
}

.ngcv-main {
  padding: 28px clamp(16px, 3vw, 48px) 65px;
}

.ngcv-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.ngcv-top h1 {
  font-size: 28px;
  letter-spacing: -0.5px;
  margin-bottom: 5px;
}

.ngcv-top p {
  color: #64748b;
  margin-bottom: 0;
}

.ngcv-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.ngcv-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  min-height: 42px;
  padding: 10px 14px;

  border: 1px solid #dbe4ef;
  border-radius: 10px;

  background: #fff;
  color: #334155;
  font-weight: 750;
  white-space: nowrap;
}

.ngcv-btn:hover:not(:disabled) {
  background: #eff6ff;
}

.ngcv-btn.blue {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}

.ngcv-btn.blue:hover:not(:disabled) {
  background: #1d4ed8;
}

.ngcv-btn.dark {
  background: #142b50;
  border-color: #142b50;
  color: #fff;
}

.ngcv-btn.danger {
  color: #dc2626;
  border-color: #fecaca;
}

.ngcv-btn.small {
  min-height: 34px;
  padding: 6px 10px;
  font-size: 12px;
}

.ngcv-card {
  background: #fff;
  border: 1px solid #e3eaf3;
  border-radius: 16px;
  box-shadow: 0 5px 20px #17385a08;
  overflow: hidden;
}

.ngcv-alert {
  padding: 13px 15px;
  margin-bottom: 16px;
  border-radius: 10px;

  background: #eff6ff;
  border: 1px solid #bfdbfe;
  color: #1d4ed8;
}

.ngcv-alert.error {
  background: #fff1f2;
  border-color: #fecdd3;
  color: #9f1239;
}

.ngcv-alert.success {
  background: #f0fdf4;
  border-color: #bbf7d0;
  color: #166534;
}

.ngcv-progress {
  padding: 22px;
  margin-bottom: 18px;
}

.ngcv-progress-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.ngcv-progress-title {
  display: flex;
  align-items: center;
  gap: 13px;
}

.ngcv-progress-title > span {
  width: 45px;
  height: 45px;

  display: grid;
  place-items: center;

  background: #eff6ff;
  border-radius: 12px;
  color: #2563eb;
}

.ngcv-progress-title h2 {
  font-size: 17px;
  margin: 0 0 4px;
}

.ngcv-progress-title p {
  font-size: 12px;
  color: #64748b;
  margin: 0;
}

.ngcv-score {
  font-size: 28px;
  font-weight: 850;
}

.ngcv-bar {
  height: 11px;
  background: #e9eff8;
  border-radius: 20px;

  margin: 19px 0 10px;
  overflow: hidden;
  position: relative;
}

.ngcv-bar > div {
  height: 100%;
  background: linear-gradient(
    90deg,
    #2563eb,
    #60a5fa
  );
  border-radius: 20px;
  transition: width 0.3s;
}

.ngcv-bar::after {
  content: "";
  position: absolute;
  left: 70%;
  top: 0;
  bottom: 0;
  border-left: 2px dashed #142b50;
}

.ngcv-note {
  display: flex;
  justify-content: space-between;
  gap: 12px;

  color: #64748b;
  font-size: 12px;
}

.ngcv-checks {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 9px;
  margin: 18px 0;
}

.ngcv-check {
  display: flex;
  align-items: center;
  gap: 8px;

  padding: 11px;
  background: #f8fafc;
  border: 1px solid #e3eaf3;
  border-radius: 10px;

  color: #64748b;
  font-size: 12px;
}

.ngcv-check.done {
  background: #f0fdf4;
  color: #166534;
  border-color: #bbf7d0;
}

.ngcv-check span {
  flex: 1;
}

.ngcv-check b {
  white-space: nowrap;
}

.ngcv-progress-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 9px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.ngcv-select-row {
  display: flex;
  align-items: center;
  gap: 13px;

  padding: 16px;
  margin-bottom: 17px;
}

.ngcv-select-row label {
  font-weight: 750;
}

.ngcv-select-row select {
  flex: 1;
}

.ngcv-input,
.ngcv-select,
.ngcv-area {
  width: 100%;
  min-width: 0;
  min-height: 43px;

  padding: 10px 12px;

  border: 1px solid #dbe3ee;
  border-radius: 9px;

  background: #fff;
  color: #1e293b;
  outline: 0;
}

.ngcv-input:focus,
.ngcv-select:focus,
.ngcv-area:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 3px #dbeafe;
}

.ngcv-area {
  min-height: 95px;
  resize: vertical;
  line-height: 1.6;
}

.ngcv-label {
  display: block;
  font-size: 12px;
  font-weight: 750;
  color: #334155;
  margin-bottom: 7px;
}

.ngcv-field {
  display: block;
  min-width: 0;
}

.ngcv-grid2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 13px;
}

.ngcv-stack {
  display: grid;
  gap: 14px;
}

.ngcv-workspace {
  display: grid;
  grid-template-columns:
    minmax(0, 1.08fr)
    minmax(0, 0.92fr);

  align-items: start;
  gap: 18px;
}

.ngcv-editor {
  display: grid;
  gap: 15px;
  min-width: 0;
}

.ngcv-section-head {
  padding: 15px 18px;
  border-bottom: 1px solid #edf1f6;

  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ngcv-section-head button {
  border: 0;
  background: none;
}

.ngcv-section-head .toggle {
  display: flex;
  align-items: center;
  gap: 9px;

  font-weight: 800;
  color: #172e50;
}

.ngcv-section-head .toggle svg:first-child {
  color: #2563eb;
}

.ngcv-section-body {
  padding: 18px;
}

.ngcv-add {
  display: flex;
  align-items: center;
  gap: 5px;

  color: #2563eb;
  font-weight: 750;
  padding: 6px;
}

.ngcv-entry {
  padding: 14px;
  border: 1px solid #e3eaf3;
  border-radius: 10px;
  background: #f8fafc;
  margin-bottom: 12px;
}

.ngcv-entry:last-child {
  margin-bottom: 0;
}

.ngcv-entry-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.ngcv-empty {
  color: #94a3b8;
  margin: 0;
  font-size: 12px;
}

.ngcv-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 10px;
}

.ngcv-tag {
  display: flex;
  align-items: center;
  gap: 6px;

  background: #eff6ff;
  color: #1d4ed8;

  padding: 6px 9px;
  border-radius: 8px;
  font-size: 12px;
}

.ngcv-tag button {
  border: 0;
  background: none;
  color: inherit;

  display: flex;
  align-items: center;
}

.ngcv-tag-row {
  display: flex;
  gap: 8px;
}

.ngcv-preview {
  min-width: 0;
  position: sticky;
  top: 16px;
}

.ngcv-preview-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.ngcv-preview-head h2 {
  font-size: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
}

.ngcv-preview-head h2 svg {
  color: #2563eb;
}

.ngcv-paper-shell {
  padding: 16px;
  background: #edf2f8;
  border: 1px solid #dbe4ef;
  border-radius: 15px;
}

.ngcv-paper {
  min-height: 680px;
  background: #fff;
  padding: 35px;

  color: #334155;
  font-size: 12px;
  line-height: 1.6;
  overflow-wrap: anywhere;

  box-shadow: 0 4px 16px #0f172a12;
}

.ngcv-paper-header {
  text-align: center;
  padding-bottom: 15px;
}

.ngcv-paper-header.modern {
  text-align: left;
  border-bottom: 2px solid #2563eb;
}

.ngcv-paper-header h2 {
  font-size: 25px;
  line-height: 1.2;
  margin: 0;
}

.ngcv-paper-header p {
  font-size: 10px;
  color: #64748b;
  margin: 7px 0 0;
}

.ngcv-paper-section {
  margin-top: 18px;
}

.ngcv-paper-section h3 {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 1px;

  border-bottom: 1px solid;
  padding-bottom: 5px;
  margin: 0 0 8px;
}

.ngcv-paper-section p {
  margin: 4px 0;
  white-space: pre-wrap;
}

.ngcv-paper-item {
  margin-bottom: 11px;
}

.ngcv-paper-meta {
  font-size: 10px;
  color: #64748b;
}

.ngcv-mobile-tabs {
  display: none;
}

@media (max-width: 1120px) {
  .ngcv-checks {
    grid-template-columns:
      repeat(2, minmax(0, 1fr));
  }

  .ngcv-workspace {
    grid-template-columns: 1fr;
  }

  .ngcv-preview {
    position: static;
  }

  .ngcv-mobile-tabs {
    display: flex;
    gap: 9px;
    margin-bottom: 15px;
  }

  .ngcv-mobile-tabs button {
    flex: 1;
  }

  .ngcv-hide {
    display: none !important;
  }
}

@media (max-width: 650px) {
  .ngcv-header {
    padding: 14px;
  }

  .ngcv-brand small {
    display: none;
  }

  .ngcv-main {
    padding: 20px 12px 45px;
  }

  .ngcv-top h1 {
    font-size: 23px;
  }

  .ngcv-actions {
    width: 100%;
  }

  .ngcv-actions button {
    flex: 1;
  }

  .ngcv-progress {
    padding: 16px;
  }

  .ngcv-progress-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .ngcv-checks {
    grid-template-columns: 1fr;
  }

  .ngcv-select-row {
    flex-wrap: wrap;
  }

  .ngcv-select-row select {
    flex-basis: 100%;
  }

  .ngcv-grid2 {
    grid-template-columns: 1fr;
  }

  .ngcv-section-body {
    padding: 14px;
  }

  .ngcv-paper-shell {
    padding: 8px;
  }

  .ngcv-paper {
    padding: 22px;
    min-height: 540px;
  }

  .ngcv-tag-row {
    flex-wrap: wrap;
  }
}
`;

// ======================================
// REUSABLE INPUT
// ======================================

function Field({
  label,
  value,
  onChange,
  multiline = false,
}) {
  return (
    <label className="ngcv-field">
      <span className="ngcv-label">
        {label}
      </span>

      {multiline ? (
        <textarea
          className="ngcv-area"
          rows={4}
          value={value ?? ""}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
        />
      ) : (
        <input
          className="ngcv-input"
          value={value ?? ""}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
        />
      )}
    </label>
  );
}

// ======================================
// COLLAPSIBLE SECTION
// ======================================

function Section({
  title,
  icon: Icon,
  children,
  onAdd,
  defaultOpen = true,
}) {
  const [open, setOpen] =
    useState(defaultOpen);

  return (
    <section className="ngcv-card">
      <div className="ngcv-section-head">
        <button
          type="button"
          className="toggle"
          onClick={() =>
            setOpen(!open)
          }
        >
          <Icon size={17} />
          {title}

          {open ? (
            <ChevronUp size={15} />
          ) : (
            <ChevronDown size={15} />
          )}
        </button>

        {onAdd && (
          <button
            type="button"
            className="ngcv-add"
            onClick={() => {
              setOpen(true);
              onAdd();
            }}
          >
            <Plus size={15} />
            Add
          </button>
        )}
      </div>

      {open && (
        <div className="ngcv-section-body">
          {children}
        </div>
      )}
    </section>
  );
}

// ======================================
// REPEATED ENTRY
// ======================================

function Entry({
  title,
  children,
  onDelete,
}) {
  return (
    <div className="ngcv-entry">
      <div className="ngcv-entry-top">
        <strong>{title}</strong>

        <button
          type="button"
          className="ngcv-btn small danger"
          onClick={onDelete}
        >
          <Trash2 size={14} />
          Remove
        </button>
      </div>

      {children}
    </div>
  );
}

// ======================================
// TAG INPUT
// ======================================

function Tags({
  label,
  items,
  onChange,
}) {
  const [input, setInput] =
    useState("");

  const add = () => {
    const additions = input
      .split(",")
      .map(clean)
      .filter(Boolean);

    if (additions.length) {
      onChange([
        ...new Set([
          ...items,
          ...additions,
        ]),
      ]);
    }

    setInput("");
  };

  return (
    <div className="ngcv-field">
      <span className="ngcv-label">
        {label}
      </span>

      <div className="ngcv-tag-row">
        <input
          className="ngcv-input"
          value={input}
          placeholder="Type and press Enter"
          onChange={(event) =>
            setInput(
              event.target.value
            )
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter"
            ) {
              event.preventDefault();
              add();
            }
          }}
        />

        <button
          type="button"
          className="ngcv-btn"
          onClick={add}
        >
          <Plus size={15} />
          Add
        </button>
      </div>

      <div className="ngcv-tags">
        {items.map(
          (item, index) => (
            <span
              className="ngcv-tag"
              key={`${item}-${index}`}
            >
              {item}

              <button
                type="button"
                aria-label={`Remove ${item}`}
                onClick={() =>
                  onChange(
                    items.filter(
                      (_, i) =>
                        i !== index
                    )
                  )
                }
              >
                <X size={13} />
              </button>
            </span>
          )
        )}
      </div>
    </div>
  );
}

// ======================================
// LIVE PREVIEW
// ======================================

function Preview({ resume }) {
  const p =
    resume.personalDetails;

  const accent =
    resume.template === "modern"
      ? "#2563eb"
      : resume.template === "minimal"
        ? "#475569"
        : "#142b50";

  const dates = (a, b) =>
    [a, b]
      .filter(has)
      .join(" - ");

  const H = ({ children }) => (
    <h3
      style={{
        color: accent,
        borderColor: accent,
      }}
    >
      {children}
    </h3>
  );

  return (
    <div className="ngcv-paper">
      <div
        className={`ngcv-paper-header ${resume.template}`}
      >
        <h2
          style={{
            color: accent,
          }}
        >
          {p.fullName ||
            "Your Name"}
        </h2>

        <p>
          {[
            p.email,
            p.phone,
            p.address,
          ]
            .filter(has)
            .join(" | ")}
        </p>

        <p>
          {[
            p.linkedin,
            p.github,
            p.portfolio,
          ]
            .filter(has)
            .join(" | ")}
        </p>
      </div>

      {has(
        resume.professionalSummary
      ) && (
        <section className="ngcv-paper-section">
          <H>
            Professional Summary
          </H>

          <p>
            {
              resume.professionalSummary
            }
          </p>
        </section>
      )}

      {resume.education.length >
        0 && (
        <section className="ngcv-paper-section">
          <H>Education</H>

          {resume.education.map(
            (item, index) => (
              <div
                className="ngcv-paper-item"
                key={index}
              >
                <strong>
                  {[
                    item.degree,
                    item.fieldOfStudy,
                  ]
                    .filter(has)
                    .join(" - ") ||
                    item.institution}
                </strong>

                <p className="ngcv-paper-meta">
                  {[
                    item.institution,

                    dates(
                      item.startDate,
                      item.endDate
                    ),
                  ]
                    .filter(has)
                    .join(" | ")}
                </p>

                {has(
                  item.grade
                ) && (
                  <p>
                    Grade:{" "}
                    {item.grade}
                  </p>
                )}

                {has(
                  item.description
                ) && (
                  <p>
                    {
                      item.description
                    }
                  </p>
                )}
              </div>
            )
          )}
        </section>
      )}

      {resume.experience.length >
        0 && (
        <section className="ngcv-paper-section">
          <H>Experience</H>

          {resume.experience.map(
            (item, index) => (
              <div
                className="ngcv-paper-item"
                key={index}
              >
                <strong>
                  {item.position ||
                    item.company}
                </strong>

                <p className="ngcv-paper-meta">
                  {[
                    item.company,
                    item.location,

                    dates(
                      item.startDate,

                      item.currentlyWorking
                        ? "Present"
                        : item.endDate
                    ),
                  ]
                    .filter(has)
                    .join(" | ")}
                </p>

                <p>
                  {
                    item.description
                  }
                </p>
              </div>
            )
          )}
        </section>
      )}

      {resume.projects.length >
        0 && (
        <section className="ngcv-paper-section">
          <H>Projects</H>

          {resume.projects.map(
            (item, index) => (
              <div
                className="ngcv-paper-item"
                key={index}
              >
                <strong>
                  {item.title}
                </strong>

                <p>
                  {
                    item.description
                  }
                </p>

                {arr(
                  item.technologies
                ).length > 0 && (
                  <p>
                    Technologies:{" "}
                    {item.technologies.join(
                      ", "
                    )}
                  </p>
                )}

                {has(
                  item.projectUrl
                ) && (
                  <p>
                    {
                      item.projectUrl
                    }
                  </p>
                )}

                {has(
                  item.githubUrl
                ) && (
                  <p>
                    {
                      item.githubUrl
                    }
                  </p>
                )}
              </div>
            )
          )}
        </section>
      )}

      {(resume.skills.technical
        .length > 0 ||
        resume.skills.soft.length >
          0) && (
        <section className="ngcv-paper-section">
          <H>Skills</H>

          {resume.skills.technical
            .length > 0 && (
            <p>
              <strong>
                Technical:{" "}
              </strong>

              {resume.skills.technical.join(
                ", "
              )}
            </p>
          )}

          {resume.skills.soft
            .length > 0 && (
            <p>
              <strong>
                Soft:{" "}
              </strong>

              {resume.skills.soft.join(
                ", "
              )}
            </p>
          )}
        </section>
      )}

      {resume.certifications
        .length > 0 && (
        <section className="ngcv-paper-section">
          <H>
            Certifications
          </H>

          {resume.certifications.map(
            (item, index) => (
              <div
                className="ngcv-paper-item"
                key={index}
              >
                <strong>
                  {item.name}
                </strong>

                <p className="ngcv-paper-meta">
                  {[
                    item.issuer,
                    item.date,
                  ]
                    .filter(has)
                    .join(" | ")}
                </p>
              </div>
            )
          )}
        </section>
      )}

      {resume.achievements
        .length > 0 && (
        <section className="ngcv-paper-section">
          <H>Achievements</H>

          <p>
            {resume.achievements.join(
              " • "
            )}
          </p>
        </section>
      )}

      {resume.languages.length >
        0 && (
        <section className="ngcv-paper-section">
          <H>Languages</H>

          <p>
            {resume.languages.join(
              ", "
            )}
          </p>
        </section>
      )}
    </div>
  );
}

// ======================================
// MAIN CV GENERATOR
// ======================================

export default function CVGenerator() {
  const navigate = useNavigate();

  const [profile, setProfile] =
    useState(null);

  const [
    profileProjects,
    setProfileProjects,
  ] = useState([]);

  const [
    profileAchievements,
    setProfileAchievements,
  ] = useState([]);

  const [resume, setResume] =
    useState(emptyResume);

  const [saved, setSaved] =
    useState([]);

  const [activeId, setActiveId] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [mobileTab, setMobileTab] =
    useState("edit");

  // ====================================
  // COMPLETION
  // ====================================

  const checks = useMemo(
    () =>
      getCompletion(
        profile,
        profileProjects
      ),
    [
      profile,
      profileProjects,
    ]
  );

  const score = checks.reduce(
    (sum, item) =>
      sum +
      (item.done
        ? item.points
        : 0),
    0
  );

  const ready =
    Boolean(profile) &&
    score >= REQUIRED;

  // ====================================
  // LOAD PROFILE AND RESUMES
  // ====================================

  useEffect(() => {
    let active = true;

    if (
      !localStorage.getItem(
        "token"
      )
    ) {
      navigate("/login", {
        replace: true,
      });

      return;
    }

    (async () => {
      const [
        profileResult,
        projectResult,
        achievementResult,
        resumeResult,
      ] = await Promise.allSettled([
        request("/api/profile"),
        request(
          "/api/projects/mine"
        ),
        request(
          "/api/achievements/mine"
        ),
        request("/api/resumes"),
      ]);

      if (!active) return;

      const loadedProfile =
        profileResult.status ===
        "fulfilled"
          ? profileResult.value
          : null;

      const projects =
        projectResult.status ===
        "fulfilled"
          ? extract(
              projectResult.value,
              "projects"
            )
          : [];

      const achievements =
        achievementResult.status ===
        "fulfilled"
          ? extract(
              achievementResult.value,
              "achievements"
            )
          : [];

      const resumes =
        resumeResult.status ===
        "fulfilled"
          ? extract(
              resumeResult.value,
              "resumes"
            )
          : [];

      setProfile(
        loadedProfile
      );

      setProfileProjects(
        projects
      );

      setProfileAchievements(
        achievements
      );

      setSaved(resumes);

      if (!loadedProfile) {
        setError(
          `Profile could not load: ${
            profileResult.reason
              ?.message ||
            "Unknown error"
          }`
        );
      } else if (
        projectResult.status ===
        "rejected"
      ) {
        setError(
          `Projects could not load: ${projectResult.reason.message}`
        );
      }

      if (
        resumeResult.status ===
        "rejected"
      ) {
        setError((old) =>
          [
            old,

            `Resumes: ${resumeResult.reason.message}`,
          ]
            .filter(Boolean)
            .join(" | ")
        );
      }

      if (resumes.length) {
        setResume(
          normalize(resumes[0])
        );

        setActiveId(
          resumes[0]._id || ""
        );
      } else if (
        loadedProfile &&
        getCompletion(
          loadedProfile,
          projects
        ).reduce(
          (sum, item) =>
            sum +
            (item.done
              ? item.points
              : 0),
          0
        ) >= REQUIRED
      ) {
        setResume(
          resumeFromProfile(
            loadedProfile,
            projects,
            achievements
          )
        );

        setNotice(
          "Your profile is ready. CV draft generated automatically."
        );
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [navigate]);

  // ====================================
  // EDIT HELPERS
  // ====================================

  const change = (
    key,
    value
  ) =>
    setResume((previous) => ({
      ...previous,
      [key]: value,
    }));

  const person = (
    key,
    value
  ) =>
    setResume((previous) => ({
      ...previous,

      personalDetails: {
        ...previous.personalDetails,
        [key]: value,
      },
    }));

  const itemChange = (
    section,
    index,
    key,
    value
  ) =>
    setResume((previous) => ({
      ...previous,

      [section]:
        previous[section].map(
          (item, i) =>
            i === index
              ? {
                  ...item,
                  [key]: value,
                }
              : item
        ),
    }));

  const add = (
    section,
    value
  ) =>
    setResume((previous) => ({
      ...previous,

      [section]: [
        ...previous[section],
        value,
      ],
    }));

  const remove = (
    section,
    index
  ) =>
    setResume((previous) => ({
      ...previous,

      [section]:
        previous[section].filter(
          (_, i) =>
            i !== index
        ),
    }));

  const changeSkills = (
    key,
    value
  ) =>
    setResume((previous) => ({
      ...previous,

      skills: {
        ...previous.skills,
        [key]: value,
      },
    }));

  // ====================================
  // REFRESH PROFILE
  // ====================================

  async function refreshProfile() {
    setRefreshing(true);
    setError("");

    const [
      profileResult,
      projectResult,
      achievementResult,
    ] = await Promise.allSettled([
      request("/api/profile"),
      request(
        "/api/projects/mine"
      ),
      request(
        "/api/achievements/mine"
      ),
    ]);

    if (
      profileResult.status ===
      "fulfilled"
    ) {
      setProfile(
        profileResult.value
      );
    } else {
      setError(
        `Profile: ${profileResult.reason.message}`
      );
    }

    if (
      projectResult.status ===
      "fulfilled"
    ) {
      setProfileProjects(
        extract(
          projectResult.value,
          "projects"
        )
      );
    } else {
      setError((old) =>
        [
          old,

          `Projects: ${projectResult.reason.message}`,
        ]
          .filter(Boolean)
          .join(" | ")
      );
    }

    if (
      achievementResult.status ===
      "fulfilled"
    ) {
      setProfileAchievements(
        extract(
          achievementResult.value,
          "achievements"
        )
      );
    }

    setRefreshing(false);
  }

  // ====================================
  // GENERATE CV
  // ====================================

  function generate() {
    if (!ready) return;

    if (
      activeId &&
      !window.confirm(
        "Create a new CV from your profile? Your saved CV will remain unchanged."
      )
    ) {
      return;
    }

    setResume(
      resumeFromProfile(
        profile,
        profileProjects,
        profileAchievements
      )
    );

    setActiveId("");

    setNotice(
      "CV generated from your profile. Review and save it."
    );

    setMobileTab(
      "preview"
    );
  }

  // ====================================
  // NEW CV
  // ====================================

  function newResume() {
    if (!ready) return;

    setResume(
      emptyResume()
    );

    setActiveId("");
    setNotice("");
    setMobileTab("edit");
  }

  // ====================================
  // SAVE CV
  // ====================================

  async function saveResume() {
    if (
      !ready ||
      saving
    ) {
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        ...resume,

        resumeTitle:
          clean(
            resume.resumeTitle
          ) || "My Resume",
      };

      [
        "_id",
        "__v",
        "createdAt",
        "updatedAt",
        "user",
      ].forEach(
        (key) =>
          delete payload[key]
      );

      const result =
        await request(
          activeId
            ? `/api/resumes/${activeId}`
            : "/api/resumes",

          {
            method: activeId
              ? "PUT"
              : "POST",

            body: JSON.stringify(
              payload
            ),
          }
        );

      if (
        result.resume?._id
      ) {
        setActiveId(
          result.resume._id
        );

        setResume(
          normalize(
            result.resume
          )
        );
      }

      const updated =
        await request(
          "/api/resumes"
        );

      setSaved(
        extract(
          updated,
          "resumes"
        )
      );

      setNotice(
        "CV saved successfully."
      );
    } catch (error) {
      setError(
        error.message
      );
    } finally {
      setSaving(false);
    }
  }

  // ====================================
  // DELETE CV
  // ====================================

  async function deleteResume() {
    if (
      !activeId ||
      deleting ||
      !window.confirm(
        "Delete this saved CV?"
      )
    ) {
      return;
    }

    setDeleting(true);
    setError("");

    try {
      await request(
        `/api/resumes/${activeId}`,
        {
          method: "DELETE",
        }
      );

      const result =
        await request(
          "/api/resumes"
        );

      const updated =
        extract(
          result,
          "resumes"
        );

      setSaved(updated);

      setActiveId(
        updated[0]?._id || ""
      );

      setResume(
        updated.length
          ? normalize(
              updated[0]
            )
          : resumeFromProfile(
              profile,
              profileProjects,
              profileAchievements
            )
      );

      setNotice(
        "CV deleted."
      );
    } catch (error) {
      setError(
        error.message
      );
    } finally {
      setDeleting(false);
    }
  }

  // ====================================
  // DOWNLOAD PDF
  // ====================================

  function downloadPDF() {
    if (!ready) {
      return setError(
        "Complete 70% of your profile first."
      );
    }

    if (
      !has(
        resume.personalDetails
          .fullName
      )
    ) {
      return setError(
        "Enter your full name before downloading."
      );
    }

    try {
      exportPDF(resume);

      setError("");

      setNotice(
        "PDF downloaded."
      );
    } catch (error) {
      setError(
        `PDF error: ${error.message}`
      );
    }
  }

  // ====================================
  // SELECT SAVED CV
  // ====================================

  const selectResume = (
    id
  ) => {
    const selected =
      saved.find(
        (item) =>
          item._id === id
      );

    setActiveId(id);

    setResume(
      selected
        ? normalize(
            selected
          )
        : emptyResume()
    );
  };

  // ====================================
  // PAGE
  // ====================================

  return (
    <div className="ngcv">
      <style>{css}</style>

      {/* FULL WIDTH HEADER */}

      <header className="ngcv-header">
        <div className="ngcv-brand">
          <div className="ngcv-logo">
            <FileText size={22} />
          </div>

          <div>
            <strong>
              CV Generator
            </strong>

            <small>
              NextGen Meetup · Career Tools
            </small>
          </div>
        </div>

        <button
          type="button"
          className="ngcv-btn"
          onClick={() =>
            navigate(
              "/dashboard"
            )
          }
        >
          <ArrowLeft size={16} />
          Dashboard
        </button>
      </header>

      <main className="ngcv-main">
        {/* TITLE AND ACTIONS */}

        <div className="ngcv-top">
          <div>
            <h1>
              Build your professional CV
            </h1>

            <p>
              Generate a CV from your saved
              profile after 70% completion.
            </p>
          </div>

          {ready && (
            <div className="ngcv-actions">
              <button
                type="button"
                className="ngcv-btn"
                onClick={newResume}
              >
                <Plus size={16} />
                New
              </button>

              <button
                type="button"
                className="ngcv-btn blue"
                disabled={saving}
                onClick={saveResume}
              >
                <Save size={16} />

                {saving
                  ? "Saving..."
                  : "Save CV"}
              </button>

              <button
                type="button"
                className="ngcv-btn dark"
                onClick={downloadPDF}
              >
                <Download size={16} />
                Download PDF
              </button>
            </div>
          )}
        </div>

        {/* MESSAGES */}

        {error && (
          <div className="ngcv-alert error">
            {error}
          </div>
        )}

        {notice && (
          <div className="ngcv-alert success">
            {notice}
          </div>
        )}

        {loading ? (
          <div
            className="ngcv-card"
            style={{
              padding: 35,
            }}
          >
            Loading profile and CV data...
          </div>
        ) : (
          <>
            {/* COMPLETION CARD */}

            <section className="ngcv-card ngcv-progress">
              <div className="ngcv-progress-top">
                <div className="ngcv-progress-title">
                  <span>
                    <ShieldCheck
                      size={23}
                    />
                  </span>

                  <div>
                    <h2>
                      Profile Completion
                    </h2>

                    <p>
                      70% required to unlock
                      CV generation and PDF
                      download.
                    </p>
                  </div>
                </div>

                <strong className="ngcv-score">
                  {profile
                    ? `${score}%`
                    : "—"}
                </strong>
              </div>

              {/* PROGRESS BAR */}

              <div className="ngcv-bar">
                <div
                  style={{
                    width: `${score}%`,
                  }}
                />
              </div>

              <div className="ngcv-note">
                <span>
                  {ready
                    ? "CV unlocked"
                    : `${Math.max(
                        0,
                        REQUIRED - score
                      )}% more needed`}
                </span>

                <span>
                  Minimum 70%
                </span>
              </div>

              {/* CHECKLIST */}

              <div className="ngcv-checks">
                {checks.map(
                  (item) => (
                    <div
                      key={item.label}
                      className={`ngcv-check ${
                        item.done
                          ? "done"
                          : ""
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2
                          size={15}
                        />
                      ) : (
                        <LockKeyhole
                          size={15}
                        />
                      )}

                      <span>
                        {
                          item.label
                        }
                      </span>

                      <b>
                        +
                        {
                          item.points
                        }
                        %
                      </b>
                    </div>
                  )
                )}
              </div>

              <div className="ngcv-progress-foot">
                <button
                  type="button"
                  className="ngcv-btn"
                  disabled={
                    refreshing
                  }
                  onClick={
                    refreshProfile
                  }
                >
                  <RefreshCw
                    size={16}
                  />

                  {refreshing
                    ? "Refreshing..."
                    : "Refresh Profile"}
                </button>

                {!ready ? (
                  <button
                    type="button"
                    className="ngcv-btn blue"
                    onClick={() =>
                      navigate(
                        "/profile"
                      )
                    }
                  >
                    <LockKeyhole
                      size={16}
                    />
                    Complete Profile
                    <ArrowRight
                      size={15}
                    />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ngcv-btn blue"
                    onClick={
                      generate
                    }
                  >
                    <FileText
                      size={16}
                    />
                    Generate from Profile
                  </button>
                )}
              </div>
            </section>

            {/* LOCKED STATE */}

            {!ready ? (
              <div
                className="ngcv-card"
                style={{
                  padding: 35,
                  textAlign: "center",
                }}
              >
                <LockKeyhole
                  size={35}
                  color="#2563eb"
                  style={{
                    margin:
                      "0 auto 12px",
                  }}
                />

                <h2
                  style={{
                    marginBottom: 8,
                  }}
                >
                  CV Generator Locked
                </h2>

                <p
                  style={{
                    color: "#64748b",
                    marginBottom: 0,
                  }}
                >
                  Complete your profile to
                  at least 70%. Your details,
                  projects and skills will
                  be imported automatically.
                </p>
              </div>
            ) : (
              <>
                {/* SAVED RESUMES */}

                <div className="ngcv-card ngcv-select-row">
                  <label htmlFor="saved-resumes">
                    My Resumes
                  </label>

                  <select
                    id="saved-resumes"
                    className="ngcv-select"
                    value={
                      activeId
                    }
                    onChange={(
                      event
                    ) =>
                      selectResume(
                        event.target
                          .value
                      )
                    }
                  >
                    <option value="">
                      New CV draft
                    </option>

                    {saved.map(
                      (item) => (
                        <option
                          key={
                            item._id
                          }
                          value={
                            item._id
                          }
                        >
                          {item.resumeTitle ||
                            "My Resume"}
                        </option>
                      )
                    )}
                  </select>

                  {activeId && (
                    <button
                      type="button"
                      className="ngcv-btn danger"
                      disabled={
                        deleting
                      }
                      onClick={
                        deleteResume
                      }
                    >
                      <Trash2
                        size={15}
                      />

                      {deleting
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  )}
                </div>

                {/* MOBILE TABS */}

                <div className="ngcv-mobile-tabs">
                  <button
                    type="button"
                    className={`ngcv-btn ${
                      mobileTab ===
                      "edit"
                        ? "blue"
                        : ""
                    }`}
                    onClick={() =>
                      setMobileTab(
                        "edit"
                      )
                    }
                  >
                    Edit Details
                  </button>

                  <button
                    type="button"
                    className={`ngcv-btn ${
                      mobileTab ===
                      "preview"
                        ? "blue"
                        : ""
                    }`}
                    onClick={() =>
                      setMobileTab(
                        "preview"
                      )
                    }
                  >
                    Live Preview
                  </button>
                </div>

                {/* EDITOR + PREVIEW */}

                <div className="ngcv-workspace">
                  <div
                    className={`ngcv-editor ${
                      mobileTab ===
                      "preview"
                        ? "ngcv-hide"
                        : ""
                    }`}
                  >
                    {/* RESUME SETTINGS */}

                    <Section
                      title="Resume Settings"
                      icon={FileText}
                    >
                      <div className="ngcv-grid2">
                        <Field
                          label="Resume Title"
                          value={
                            resume.resumeTitle
                          }
                          onChange={(
                            value
                          ) =>
                            change(
                              "resumeTitle",
                              value
                            )
                          }
                        />

                        <label className="ngcv-field">
                          <span className="ngcv-label">
                            Template
                          </span>

                          <select
                            className="ngcv-select"
                            value={
                              resume.template
                            }
                            onChange={(
                              event
                            ) =>
                              change(
                                "template",
                                event
                                  .target
                                  .value
                              )
                            }
                          >
                            <option value="classic">
                              Classic
                            </option>

                            <option value="modern">
                              Modern
                            </option>

                            <option value="minimal">
                              Minimal
                            </option>
                          </select>
                        </label>
                      </div>
                    </Section>

                    {/* PERSONAL DETAILS */}

                    <Section
                      title="Personal Details"
                      icon={UserRound}
                    >
                      <div className="ngcv-stack">
                        <div className="ngcv-grid2">
                          {[
                            [
                              "fullName",
                              "Full Name",
                            ],
                            [
                              "email",
                              "Email",
                            ],
                            [
                              "phone",
                              "Phone",
                            ],
                            [
                              "address",
                              "Location",
                            ],
                            [
                              "linkedin",
                              "LinkedIn",
                            ],
                            [
                              "github",
                              "GitHub",
                            ],
                            [
                              "portfolio",
                              "Portfolio",
                            ],
                          ].map(
                            ([
                              key,
                              label,
                            ]) => (
                              <Field
                                key={
                                  key
                                }
                                label={
                                  label
                                }
                                value={
                                  resume
                                    .personalDetails[
                                    key
                                  ]
                                }
                                onChange={(
                                  value
                                ) =>
                                  person(
                                    key,
                                    value
                                  )
                                }
                              />
                            )
                          )}
                        </div>

                        <Field
                          multiline
                          label="Professional Summary"
                          value={
                            resume.professionalSummary
                          }
                          onChange={(
                            value
                          ) =>
                            change(
                              "professionalSummary",
                              value
                            )
                          }
                        />
                      </div>
                    </Section>

                    {/* EDUCATION */}

                    <Section
                      title="Education"
                      icon={
                        GraduationCap
                      }
                      onAdd={() =>
                        add(
                          "education",
                          emptyEducation()
                        )
                      }
                    >
                      {!resume.education
                        .length && (
                        <p className="ngcv-empty">
                          No education added.
                        </p>
                      )}

                      {resume.education.map(
                        (
                          item,
                          index
                        ) => (
                          <Entry
                            key={
                              index
                            }
                            title={`Education ${
                              index +
                              1
                            }`}
                            onDelete={() =>
                              remove(
                                "education",
                                index
                              )
                            }
                          >
                            <div className="ngcv-stack">
                              <div className="ngcv-grid2">
                                {[
                                  [
                                    "institution",
                                    "Institution",
                                  ],
                                  [
                                    "degree",
                                    "Degree",
                                  ],
                                  [
                                    "fieldOfStudy",
                                    "Branch / Field",
                                  ],
                                  [
                                    "startDate",
                                    "Start Date",
                                  ],
                                  [
                                    "endDate",
                                    "End Date",
                                  ],
                                  [
                                    "grade",
                                    "CGPA / Percentage",
                                  ],
                                ].map(
                                  ([
                                    key,
                                    label,
                                  ]) => (
                                    <Field
                                      key={
                                        key
                                      }
                                      label={
                                        label
                                      }
                                      value={
                                        item[
                                          key
                                        ]
                                      }
                                      onChange={(
                                        value
                                      ) =>
                                        itemChange(
                                          "education",
                                          index,
                                          key,
                                          value
                                        )
                                      }
                                    />
                                  )
                                )}
                              </div>

                              <Field
                                multiline
                                label="Description"
                                value={
                                  item.description
                                }
                                onChange={(
                                  value
                                ) =>
                                  itemChange(
                                    "education",
                                    index,
                                    "description",
                                    value
                                  )
                                }
                              />
                            </div>
                          </Entry>
                        )
                      )}
                    </Section>

                    {/* EXPERIENCE */}

                    <Section
                      title="Experience"
                      icon={
                        BriefcaseBusiness
                      }
                      defaultOpen={
                        false
                      }
                      onAdd={() =>
                        add(
                          "experience",
                          emptyExperience()
                        )
                      }
                    >
                      {!resume.experience
                        .length && (
                        <p className="ngcv-empty">
                          No experience added.
                        </p>
                      )}

                      {resume.experience.map(
                        (
                          item,
                          index
                        ) => (
                          <Entry
                            key={
                              index
                            }
                            title={`Experience ${
                              index +
                              1
                            }`}
                            onDelete={() =>
                              remove(
                                "experience",
                                index
                              )
                            }
                          >
                            <div className="ngcv-stack">
                              <div className="ngcv-grid2">
                                {[
                                  [
                                    "company",
                                    "Company",
                                  ],
                                  [
                                    "position",
                                    "Position",
                                  ],
                                  [
                                    "location",
                                    "Location",
                                  ],
                                  [
                                    "startDate",
                                    "Start Date",
                                  ],
                                  [
                                    "endDate",
                                    "End Date",
                                  ],
                                ].map(
                                  ([
                                    key,
                                    label,
                                  ]) => (
                                    <Field
                                      key={
                                        key
                                      }
                                      label={
                                        label
                                      }
                                      value={
                                        item[
                                          key
                                        ]
                                      }
                                      onChange={(
                                        value
                                      ) =>
                                        itemChange(
                                          "experience",
                                          index,
                                          key,
                                          value
                                        )
                                      }
                                    />
                                  )
                                )}
                              </div>

                              <label
                                style={{
                                  display:
                                    "flex",
                                  alignItems:
                                    "center",
                                  gap: 8,
                                  cursor:
                                    "pointer",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(
                                    item.currentlyWorking
                                  )}
                                  onChange={(
                                    event
                                  ) =>
                                    itemChange(
                                      "experience",
                                      index,
                                      "currentlyWorking",
                                      event
                                        .target
                                        .checked
                                    )
                                  }
                                />

                                Currently working
                              </label>

                              <Field
                                multiline
                                label="Description"
                                value={
                                  item.description
                                }
                                onChange={(
                                  value
                                ) =>
                                  itemChange(
                                    "experience",
                                    index,
                                    "description",
                                    value
                                  )
                                }
                              />
                            </div>
                          </Entry>
                        )
                      )}
                    </Section>

                    {/* PROJECTS */}

                    <Section
                      title="Projects"
                      icon={
                        FolderGit2
                      }
                      defaultOpen={
                        false
                      }
                      onAdd={() =>
                        add(
                          "projects",
                          emptyProject()
                        )
                      }
                    >
                      {!resume.projects
                        .length && (
                        <p className="ngcv-empty">
                          No projects added.
                        </p>
                      )}

                      {resume.projects.map(
                        (
                          item,
                          index
                        ) => (
                          <Entry
                            key={
                              index
                            }
                            title={`Project ${
                              index +
                              1
                            }`}
                            onDelete={() =>
                              remove(
                                "projects",
                                index
                              )
                            }
                          >
                            <div className="ngcv-stack">
                              <div className="ngcv-grid2">
                                <Field
                                  label="Project Name"
                                  value={
                                    item.title
                                  }
                                  onChange={(
                                    value
                                  ) =>
                                    itemChange(
                                      "projects",
                                      index,
                                      "title",
                                      value
                                    )
                                  }
                                />

                                <Field
                                  label="Project URL"
                                  value={
                                    item.projectUrl
                                  }
                                  onChange={(
                                    value
                                  ) =>
                                    itemChange(
                                      "projects",
                                      index,
                                      "projectUrl",
                                      value
                                    )
                                  }
                                />

                                <Field
                                  label="GitHub URL"
                                  value={
                                    item.githubUrl
                                  }
                                  onChange={(
                                    value
                                  ) =>
                                    itemChange(
                                      "projects",
                                      index,
                                      "githubUrl",
                                      value
                                    )
                                  }
                                />
                              </div>

                              <Field
                                multiline
                                label="Description"
                                value={
                                  item.description
                                }
                                onChange={(
                                  value
                                ) =>
                                  itemChange(
                                    "projects",
                                    index,
                                    "description",
                                    value
                                  )
                                }
                              />

                              <Tags
                                label="Technologies"
                                items={arr(
                                  item.technologies
                                )}
                                onChange={(
                                  value
                                ) =>
                                  itemChange(
                                    "projects",
                                    index,
                                    "technologies",
                                    value
                                  )
                                }
                              />
                            </div>
                          </Entry>
                        )
                      )}
                    </Section>

                    {/* SKILLS */}

                    <Section
                      title="Skills"
                      icon={Wrench}
                      defaultOpen={
                        false
                      }
                    >
                      <div className="ngcv-stack">
                        <Tags
                          label="Technical Skills"
                          items={
                            resume.skills
                              .technical
                          }
                          onChange={(
                            value
                          ) =>
                            changeSkills(
                              "technical",
                              value
                            )
                          }
                        />

                        <Tags
                          label="Soft Skills"
                          items={
                            resume.skills
                              .soft
                          }
                          onChange={(
                            value
                          ) =>
                            changeSkills(
                              "soft",
                              value
                            )
                          }
                        />
                      </div>
                    </Section>

                    {/* CERTIFICATIONS */}

                    <Section
                      title="Certifications"
                      icon={Award}
                      defaultOpen={
                        false
                      }
                      onAdd={() =>
                        add(
                          "certifications",
                          emptyCertification()
                        )
                      }
                    >
                      {!resume.certifications
                        .length && (
                        <p className="ngcv-empty">
                          No certifications added.
                        </p>
                      )}

                      {resume.certifications.map(
                        (
                          item,
                          index
                        ) => (
                          <Entry
                            key={
                              index
                            }
                            title={`Certification ${
                              index +
                              1
                            }`}
                            onDelete={() =>
                              remove(
                                "certifications",
                                index
                              )
                            }
                          >
                            <div className="ngcv-grid2">
                              {[
                                [
                                  "name",
                                  "Certificate Name",
                                ],
                                [
                                  "issuer",
                                  "Issuer",
                                ],
                                [
                                  "date",
                                  "Date",
                                ],
                                [
                                  "credentialUrl",
                                  "Credential URL",
                                ],
                              ].map(
                                ([
                                  key,
                                  label,
                                ]) => (
                                  <Field
                                    key={
                                      key
                                    }
                                    label={
                                      label
                                    }
                                    value={
                                      item[
                                        key
                                      ]
                                    }
                                    onChange={(
                                      value
                                    ) =>
                                      itemChange(
                                        "certifications",
                                        index,
                                        key,
                                        value
                                      )
                                    }
                                  />
                                )
                              )}
                            </div>
                          </Entry>
                        )
                      )}
                    </Section>

                    {/* ACHIEVEMENTS AND LANGUAGES */}

                    <Section
                      title="Achievements & Languages"
                      icon={Award}
                      defaultOpen={
                        false
                      }
                    >
                      <div className="ngcv-stack">
                        <Tags
                          label="Achievements"
                          items={
                            resume.achievements
                          }
                          onChange={(
                            value
                          ) =>
                            change(
                              "achievements",
                              value
                            )
                          }
                        />

                        <Tags
                          label="Languages"
                          items={
                            resume.languages
                          }
                          onChange={(
                            value
                          ) =>
                            change(
                              "languages",
                              value
                            )
                          }
                        />
                      </div>
                    </Section>
                  </div>

                  {/* LIVE PREVIEW */}

                  <div
                    className={`ngcv-preview ${
                      mobileTab ===
                      "edit"
                        ? "ngcv-hide"
                        : ""
                    }`}
                  >
                    <div className="ngcv-preview-head">
                      <h2>
                        <FileText
                          size={18}
                        />
                        Live Preview
                      </h2>

                      <strong
                        style={{
                          color:
                            "#2563eb",
                          textTransform:
                            "capitalize",
                        }}
                      >
                        {
                          resume.template
                        }
                      </strong>
                    </div>

                    <div className="ngcv-paper-shell">
                      <Preview
                        resume={
                          resume
                        }
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}
