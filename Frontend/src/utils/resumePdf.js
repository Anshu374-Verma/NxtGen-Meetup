
import { jsPDF } from "jspdf";

export function downloadResumePDF(resume) {
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  const PAGE_WIDTH = 210;
  const PAGE_HEIGHT = 297;
  const MARGIN = 18;
  const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
  const BOTTOM_LIMIT = PAGE_HEIGHT - MARGIN;

  const template = resume.template || "classic";

  const accent =
    template === "modern"
      ? [37, 99, 235]
      : template === "minimal"
        ? [51, 65, 85]
        : [11, 35, 71];

  const dark = [15, 23, 42];
  const muted = [90, 105, 125];

  let y = MARGIN;

  const value = (text) =>
    String(text ?? "").trim();

  const hasValue = (text) =>
    Boolean(value(text));

  const list = (items) =>
    Array.isArray(items) ? items : [];

  const setColor = (color) => {
    pdf.setTextColor(...color);
  };

  const setFont = (size = 10, bold = false) => {
    pdf.setFont(
      "helvetica",
      bold ? "bold" : "normal"
    );
    pdf.setFontSize(size);
  };

  function newPage() {
    pdf.addPage();
    y = MARGIN;
  }

  function ensureSpace(height = 8) {
    if (y + height > BOTTOM_LIMIT) {
      newPage();
    }
  }

  function writeText(
    text,
    {
      size = 9.5,
      bold = false,
      color = dark,
      indent = 0,
      lineHeight = 5,
      after = 2,
    } = {}
  ) {
    if (!hasValue(text)) return;

    setFont(size, bold);
    setColor(color);

    const maxWidth = CONTENT_WIDTH - indent;

    const paragraphs = value(text).split("\n");

    paragraphs.forEach((paragraph) => {
      if (!paragraph.trim()) {
        ensureSpace(lineHeight);
        y += lineHeight;
        return;
      }

      const lines = pdf.splitTextToSize(
        paragraph,
        maxWidth
      );

      lines.forEach((line) => {
        ensureSpace(lineHeight);

        pdf.text(
          line,
          MARGIN + indent,
          y
        );

        y += lineHeight;
      });
    });

    y += after;
  }

  function sectionHeading(title) {
    ensureSpace(17);

    y += 3;

    setFont(11, true);
    setColor(accent);

    pdf.text(
      title.toUpperCase(),
      MARGIN,
      y
    );

    y += 2.5;

    pdf.setDrawColor(...accent);
    pdf.setLineWidth(0.35);

    pdf.line(
      MARGIN,
      y,
      PAGE_WIDTH - MARGIN,
      y
    );

    y += 6;
  }

  function entryHeading(title, subtitle = "") {
    ensureSpace(15);

    writeText(title, {
      size: 10,
      bold: true,
      color: dark,
      after: 0.5,
    });

    if (hasValue(subtitle)) {
      writeText(subtitle, {
        size: 8.7,
        color: muted,
        after: 2,
      });
    }
  }

  function dateRange(start, end) {
    return [value(start), value(end)]
      .filter(Boolean)
      .join(" - ");
  }

  function writeBullets(items) {
    list(items).forEach((item) => {
      if (hasValue(item)) {
        writeText(`- ${value(item)}`, {
          indent: 3,
          after: 1,
        });
      }
    });
  }

  // ===================================
  // PERSONAL DETAILS
  // ===================================

  const personal = resume.personalDetails || {};

  writeText(
    personal.fullName || "Your Full Name",
    {
      size: 21,
      bold: true,
      color: accent,
      lineHeight: 9,
      after: 3,
    }
  );

  const contact = [
    personal.email,
    personal.phone,
    personal.address,
  ]
    .filter(hasValue)
    .join(" | ");

  writeText(contact, {
    size: 9,
    color: muted,
    after: 2,
  });

  [
    personal.linkedin,
    personal.github,
    personal.portfolio,
  ]
    .filter(hasValue)
    .forEach((link) => {
      writeText(link, {
        size: 8.5,
        color: muted,
        after: 1,
      });
    });

  y += 3;

  // ===================================
  // PROFESSIONAL SUMMARY
  // ===================================

  if (hasValue(resume.professionalSummary)) {
    sectionHeading("Professional Summary");

    writeText(resume.professionalSummary);
  }

  // ===================================
  // EDUCATION
  // ===================================

  if (list(resume.education).length > 0) {
    sectionHeading("Education");

    resume.education.forEach((item) => {
      const title = [
        item.degree,
        item.fieldOfStudy,
      ]
        .filter(hasValue)
        .join(" - ");

      const subtitle = [
        item.institution,
        dateRange(item.startDate, item.endDate),
      ]
        .filter(hasValue)
        .join(" | ");

      entryHeading(
        title || item.institution || "Education",
        subtitle
      );

      if (hasValue(item.grade)) {
        writeText(`Grade / CGPA: ${item.grade}`);
      }

      writeText(item.description);

      y += 2;
    });
  }

  // ===================================
  // EXPERIENCE
  // ===================================

  if (list(resume.experience).length > 0) {
    sectionHeading("Work Experience");

    resume.experience.forEach((item) => {
      const dates = dateRange(
        item.startDate,
        item.currentlyWorking
          ? "Present"
          : item.endDate
      );

      const subtitle = [
        item.company,
        item.location,
        dates,
      ]
        .filter(hasValue)
        .join(" | ");

      entryHeading(
        item.position || "Experience",
        subtitle
      );

      writeText(item.description);

      y += 2;
    });
  }

  // ===================================
  // PROJECTS
  // ===================================

  if (list(resume.projects).length > 0) {
    sectionHeading("Projects");

    resume.projects.forEach((item) => {
      entryHeading(item.title || "Project");

      writeText(item.description);

      if (list(item.technologies).length > 0) {
        writeText(
          `Technologies: ${item.technologies.join(", ")}`
        );
      }

      if (hasValue(item.projectUrl)) {
        writeText(`Project: ${item.projectUrl}`, {
          size: 8.5,
          color: muted,
        });
      }

      if (hasValue(item.githubUrl)) {
        writeText(`GitHub: ${item.githubUrl}`, {
          size: 8.5,
          color: muted,
        });
      }

      y += 2;
    });
  }

  // ===================================
  // SKILLS
  // ===================================

  const technical = list(resume.skills?.technical);
  const soft = list(resume.skills?.soft);

  if (technical.length > 0 || soft.length > 0) {
    sectionHeading("Skills");

    if (technical.length > 0) {
      writeText(
        `Technical Skills: ${technical.join(", ")}`
      );
    }

    if (soft.length > 0) {
      writeText(
        `Soft Skills: ${soft.join(", ")}`
      );
    }
  }

  // ===================================
  // CERTIFICATIONS
  // ===================================

  if (list(resume.certifications).length > 0) {
    sectionHeading("Certifications");

    resume.certifications.forEach((item) => {
      entryHeading(
        item.name || "Certification",
        [item.issuer, item.date]
          .filter(hasValue)
          .join(" | ")
      );

      if (hasValue(item.credentialUrl)) {
        writeText(item.credentialUrl, {
          size: 8.5,
          color: muted,
        });
      }
    });
  }

  // ===================================
  // ACHIEVEMENTS
  // ===================================

  if (list(resume.achievements).length > 0) {
    sectionHeading("Achievements");
    writeBullets(resume.achievements);
  }

  // ===================================
  // LANGUAGES
  // ===================================

  if (list(resume.languages).length > 0) {
    sectionHeading("Languages");

    writeText(
      resume.languages.join(", ")
    );
  }

  // ===================================
  // PAGE NUMBERS
  // ===================================

  const totalPages = pdf.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    pdf.setPage(page);

    setFont(8);
    setColor(muted);

    pdf.text(
      `Page ${page} of ${totalPages}`,
      PAGE_WIDTH - MARGIN,
      PAGE_HEIGHT - 10,
      { align: "right" }
    );
  }

  // ===================================
  // DOWNLOAD
  // ===================================

  const fileName = (
    personal.fullName ||
    resume.resumeTitle ||
    "My_Resume"
  )
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 60);

  pdf.save(`${fileName}_Resume.pdf`);
}
