const User = require("../models/user");
const AcademicIdentity = require("../models/AcademicIdentity");

// =========================
// GET MY PROFILE
// =========================

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const academicIdentity = await AcademicIdentity.findOne({
      user: userId,
    });

    return res.status(200).json({
      success: true,
      user,
      academicIdentity: academicIdentity || null,
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// =========================
// UPDATE MY PROFILE
// =========================

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const {
      // User fields
      name,
      email,
      mobile,
      headline,
      about,
      location,
      profileImage,
      skills,

      // Academic fields
      university,
      college,
      department,
      batchYear,
      rollNumber,
    } = req.body;

    // =========================
    // FIND USER
    // =========================

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // =========================
    // UPDATE USER FIELDS
    // =========================

    if (name !== undefined) {
      user.name = name;
    }

    if (email !== undefined) {
      user.email = email;
    }

    if (mobile !== undefined) {
      user.mobile = mobile;
    }

    if (headline !== undefined) {
      user.headline = headline;
    }

    if (about !== undefined) {
      user.about = about;
    }

    if (location !== undefined) {
      user.location = location;
    }

    if (profileImage !== undefined) {
      user.profileImage = profileImage;
    }

    if (skills !== undefined) {
      user.skills = skills;
    }

    await user.save();

    // =========================
    // UPDATE ACADEMIC IDENTITY
    // =========================

    const academicIdentity = await AcademicIdentity.findOne({
      user: userId,
    });

    if (academicIdentity) {
      if (university !== undefined) {
        academicIdentity.university = university;
      }

      if (college !== undefined) {
        academicIdentity.college = college;
      }

      if (department !== undefined) {
        academicIdentity.department = department;
      }

      if (batchYear !== undefined && batchYear !== "") {
        academicIdentity.batchYear = Number(batchYear);
      }

      if (rollNumber !== undefined) {
        academicIdentity.rollNumber = rollNumber;
      }

      await academicIdentity.save();
    }

    // =========================
    // GET UPDATED DATA
    // =========================

    const updatedUser = await User.findById(userId).select("-password");

    const updatedAcademicIdentity = await AcademicIdentity.findOne({
      user: userId,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",

      user: updatedUser,

      academicIdentity: updatedAcademicIdentity || null,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};


module.exports = {
  getProfile,
  updateProfile,
};