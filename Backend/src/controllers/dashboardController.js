const User = require("../models/user");
const AcademicIdentity = require("../models/AcademicIdentity");

const getDashboard = async (req, res) => {
  try {
    // JWT middleware se logged-in user ki ID
    const userId = req.user.id;

    // User data
    const user = await User.findById(userId).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Academic data
    const academicIdentity = await AcademicIdentity.findOne({
      user: userId,
    });

    return res.status(200).json({
      success: true,

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        verificationStatus: user.verificationStatus,
      },

      academicIdentity: academicIdentity || null,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

module.exports = {
  getDashboard,
};