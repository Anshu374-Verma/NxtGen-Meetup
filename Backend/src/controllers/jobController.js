const mongoose = require("mongoose");
const Job = require("../models/Job");
const JobApplication = require("../models/JobApplication");

function userId(req) {
  return String(
    req.user?._id ||
      req.user?.id ||
      req.user?.userId ||
      ""
  );
}

function isAlumni(req) {
  return String(req.user?.role || "").toLowerCase() === "alumni";
}

function isStudent(req) {
  return String(req.user?.role || "").toLowerCase() === "student";
}

function validId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function fail(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
  });
}

function safeText(value, max = 5000) {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}

function validApplyUrl(value) {
  if (!value) return true;

  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

// GET /api/jobs
exports.getJobs = async (req, res) => {
  try {
    const { search = "", type = "", mode = "" } = req.query;

    const filter = { status: "active" };

    if (["Job", "Internship"].includes(type)) {
      filter.type = type;
    }

    if (["Remote", "On-site", "Hybrid"].includes(mode)) {
      filter.mode = mode;
    }

    if (String(search).trim()) {
      const escaped = String(search)
        .trim()
        .slice(0, 100)
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { company: { $regex: escaped, $options: "i" } },
        { skills: { $regex: escaped, $options: "i" } },
      ];
    }

    const jobs = await Job.find(filter)
      .populate("postedBy", "name role")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const mine = userId(req);

    const applications = mine
      ? await JobApplication.find({
          applicant: mine,
          job: { $in: jobs.map((job) => job._id) },
        }).select("job status")
      : [];

    const applicationMap = new Map(
      applications.map((item) => [
        String(item.job),
        item.status,
      ])
    );

    const result = jobs.map((job) => ({
      ...job,
      applicationStatus:
        applicationMap.get(String(job._id)) || null,
    }));

    res.json({ success: true, jobs: result });
  } catch (error) {
    console.error("Get jobs:", error);
    fail(res, 500, "Unable to load jobs");
  }
};

// POST /api/jobs
exports.createJob = async (req, res) => {
  try {
    if (!isAlumni(req)) {
      return fail(res, 403, "Only alumni can post jobs");
    }

    const {
      title,
      company,
      type,
      location,
      mode,
      salary,
      description,
      skills,
      applyUrl,
      deadline,
    } = req.body;

    if (
      !safeText(title) ||
      !safeText(company) ||
      !safeText(location) ||
      !safeText(description)
    ) {
      return fail(res, 400, "Fill all required fields");
    }

    if (!["Job", "Internship"].includes(type)) {
      return fail(res, 400, "Invalid job type");
    }

    if (
      mode &&
      !["Remote", "On-site", "Hybrid"].includes(mode)
    ) {
      return fail(res, 400, "Invalid work mode");
    }

    if (!validApplyUrl(applyUrl)) {
      return fail(res, 400, "Enter a valid application URL");
    }

    if (
      deadline &&
      (Number.isNaN(new Date(deadline).getTime()) ||
        new Date(deadline) < new Date())
    ) {
      return fail(res, 400, "Enter a valid future deadline");
    }

    const job = await Job.create({
      title: safeText(title, 120),
      company: safeText(company, 120),
      type,
      location: safeText(location, 150),
      mode: mode || "On-site",
      salary: safeText(salary, 100),
      description: safeText(description),
      skills: Array.isArray(skills)
        ? skills
            .filter((skill) => typeof skill === "string")
            .map((skill) => skill.trim().slice(0, 60))
            .filter(Boolean)
            .slice(0, 20)
        : [],
      applyUrl: safeText(applyUrl, 500),
      deadline: deadline || null,
      postedBy: userId(req),
    });

    res.status(201).json({ success: true, job });
  } catch (error) {
    console.error("Create job:", error);
    fail(res, 500, "Unable to create job");
  }
};

// GET /api/jobs/mine
exports.getMyJobs = async (req, res) => {
  try {
    if (!isAlumni(req)) {
      return fail(res, 403, "Only alumni can view posted jobs");
    }

    const jobs = await Job.find({
      postedBy: userId(req),
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ success: true, jobs });
  } catch (error) {
    console.error("My jobs:", error);
    fail(res, 500, "Unable to load your jobs");
  }
};

// PATCH /api/jobs/:id/close
exports.closeJob = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return fail(res, 400, "Invalid job ID");
    }

    const job = await Job.findOneAndUpdate(
      {
        _id: req.params.id,
        postedBy: userId(req),
      },
      { status: "closed" },
      { new: true }
    );

    if (!job) {
      return fail(res, 404, "Job not found or access denied");
    }

    res.json({ success: true, job });
  } catch (error) {
    console.error("Close job:", error);
    fail(res, 500, "Unable to close job");
  }
};

// POST /api/jobs/:id/apply
exports.applyJob = async (req, res) => {
  try {
    if (!isStudent(req)) {
      return fail(res, 403, "Only students can apply");
    }

    if (!validId(req.params.id)) {
      return fail(res, 400, "Invalid job ID");
    }

    const job = await Job.findById(req.params.id);

    if (!job || job.status !== "active") {
      return fail(res, 404, "Job is not available");
    }

    if (job.deadline && job.deadline < new Date()) {
      return fail(res, 400, "Application deadline has passed");
    }

    const coverLetter = safeText(
      req.body.coverLetter,
      3000
    );

    const resumeUrl = safeText(req.body.resumeUrl, 500);

    if (!resumeUrl || !validApplyUrl(resumeUrl)) {
      return fail(res, 400, "Valid resume URL is required");
    }

    const application = await JobApplication.create({
      job: job._id,
      applicant: userId(req),
      coverLetter,
      resumeUrl,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return fail(res, 409, "You already applied to this job");
    }

    console.error("Apply job:", error);
    fail(res, 500, "Unable to submit application");
  }
};

// GET /api/jobs/:id/applications
exports.getApplications = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return fail(res, 400, "Invalid job ID");
    }

    const job = await Job.findOne({
      _id: req.params.id,
      postedBy: userId(req),
    });

    if (!job) {
      return fail(res, 404, "Job not found or access denied");
    }

    const applications = await JobApplication.find({
      job: job._id,
    })
      .populate("applicant", "name email role")
      .sort({ createdAt: -1 });

    res.json({ success: true, applications });
  } catch (error) {
    console.error("Applications:", error);
    fail(res, 500, "Unable to load applications");
  }
};

// PATCH /api/jobs/applications/:applicationId/status
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!validId(applicationId)) {
      return fail(res, 400, "Invalid application ID");
    }

    if (
      !["pending", "reviewed", "accepted", "rejected"].includes(
        status
      )
    ) {
      return fail(res, 400, "Invalid application status");
    }

    const application = await JobApplication.findById(
      applicationId
    ).populate("job", "postedBy");

    if (!application) {
      return fail(res, 404, "Application not found");
    }

    if (
      String(application.job?.postedBy) !== userId(req)
    ) {
      return fail(res, 403, "Access denied");
    }

    application.status = status;
    await application.save();

    res.json({ success: true, application });
  } catch (error) {
    console.error("Update application:", error);
    fail(res, 500, "Unable to update application");
  }
};