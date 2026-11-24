
const mongoose = require("mongoose");
const User = require("../models/User");
const AcademicIdentity = require("../models/AcademicIdentity");

const COLLEGE_NAME =
  "Samrat Ashok Rajkiya Engineering College, Mirzapur";

// College names ko normalize karna
const normalizeCollege = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .trim();


const collegeAliases = [
  "SAREC",
  "SAREC Mirzapur",
  "SAREC Mirzapur Uttar Pradesh",
  "Samrat Ashok Rajkiya Engineering College",
  "Samrat Ashok Rajkiya Engineering College Mirzapur",
  "Samrat Ashok Rajkiya Engineering College Mirzapur Uttar Pradesh",
  "Rajkiya Engineering College Mirzapur",
  "Rajkiya Engineering College Mirzapur Uttar Pradesh",
].map(normalizeCollege);


const isSameCollege = (first, second) => {
  const a = normalizeCollege(first);
  const b = normalizeCollege(second);

  if (!a || !b) return false;

  if (a === b) return true;

  return (
    collegeAliases.includes(a) &&
    collegeAliases.includes(b)
  );
};

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const clean = (value) =>
  typeof value === "string"
    ? value.trim().slice(0, 100)
    : "";

const getUserId = (req) =>
  req.user?._id || req.user?.id || req.userId;

const publicFields = [
  "name",
  "headline",
  "about",
  "profileImage",
  "company",
  "jobRole",
  "skills",
  "projects",
  "location",
  "verificationStatus",
  "createdAt",
].join(" ");

// ===================================
// GET ALL ALUMNI
// GET /api/alumni
// ===================================

exports.getAlumni = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Please login again.",
      });
    }

    const myAcademic = await AcademicIdentity.findOne({
      user: userId,
    }).lean();

    if (!myAcademic?.college) {
      return res.status(400).json({
        success: false,
        message: "Please complete your college information.",
      });
    }

    const {
      search,
      branch,
      batch,
      company,
      role,
      skills,
    } = req.query;

    const regex = (value) => ({
      $regex: escapeRegex(clean(value)),
      $options: "i",
    });

    // Fetch college records and match aliases
    const academicRecords = await AcademicIdentity.find({
      ...(clean(branch)
        ? { department: regex(branch) }
        : {}),
      ...(clean(batch) && Number.isInteger(Number(clean(batch)))
        ? { batchYear: Number(clean(batch)) }
        : {}),
    }).lean();

    if (
      clean(batch) &&
      !Number.isInteger(Number(clean(batch)))
    ) {
      return res.json({
        success: true,
        college: COLLEGE_NAME,
        count: 0,
        alumni: [],
      });
    }

    const matchingAcademics = academicRecords.filter(
      (record) =>
        isSameCollege(myAcademic.college, record.college)
    );

    const academicMap = new Map(
      matchingAcademics.map((item) => [
        String(item.user),
        item,
      ])
    );

    const alumniIds = matchingAcademics
      .map((item) => item.user)
      .filter(
        (id) => id && String(id) !== String(userId)
      );

    const filter = {
      _id: { $in: alumniIds },
      role: "alumni",
    };

    if (clean(company)) {
      filter.company = regex(company);
    }

    if (clean(role)) {
      filter.jobRole = regex(role);
    }

    if (clean(skills)) {
      filter.skills = regex(skills);
    }

    if (clean(search)) {
      filter.$or = [
        { name: regex(search) },
        { company: regex(search) },
        { jobRole: regex(search) },
        { skills: regex(search) },
      ];
    }

    const users = await User.find(filter)
      .select(publicFields)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const alumni = users.map((user) => {
      const academic = academicMap.get(
        String(user._id)
      );

      return {
        ...user,
        college: COLLEGE_NAME,
        department: academic?.department || "",
        batchYear: academic?.batchYear ?? "",
      };
    });

    return res.status(200).json({
      success: true,
      college: COLLEGE_NAME,
      count: alumni.length,
      alumni,
    });
  } catch (error) {
    console.error("Alumni list error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch alumni.",
    });
  }
};

// ===================================
// GET SINGLE ALUMNI PROFILE
// GET /api/alumni/:id
// ===================================

exports.getAlumniById = async (req, res) => {
  try {
    const userId = getUserId(req);
    const alumniId = req.params.id;

    if (!userId || !mongoose.isValidObjectId(userId)) {
      return res.status(401).json({
        success: false,
        message: "Please login again.",
      });
    }

    if (!mongoose.isValidObjectId(alumniId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid alumni ID.",
      });
    }

    const myAcademic = await AcademicIdentity.findOne({
      user: userId,
    }).lean();

    if (!myAcademic?.college) {
      return res.status(403).json({
        success: false,
        message: "College information required.",
      });
    }

    const alumniAcademic =
      await AcademicIdentity.findOne({
        user: alumniId,
      }).lean();

    if (
      !alumniAcademic ||
      !isSameCollege(
        myAcademic.college,
        alumniAcademic.college
      )
    ) {
      return res.status(404).json({
        success: false,
        message: "Alumni not found in your college.",
      });
    }

    const user = await User.findOne({
      _id: alumniId,
      role: "alumni",
    })
      .select(publicFields)
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Alumni not found.",
      });
    }

    return res.status(200).json({
      success: true,
      alumni: {
        ...user,
        college: COLLEGE_NAME,
        department: alumniAcademic.department,
        batchYear: alumniAcademic.batchYear,
      },
    });
  } catch (error) {
    console.error("Alumni profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch alumni profile.",
    });
  }
};
