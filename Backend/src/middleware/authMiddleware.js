const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function protect(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) return res.status(401).json({ success: false, message: "Please sign in." });
  try {
    const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!decoded.id) return res.status(401).json({ success: false, message: "Invalid session." });
    const user = await User.findById(decoded.id).select("_id name email role verificationStatus");
    if (!user || user.verificationStatus === "rejected") {
      return res.status(401).json({ success: false, message: "Account unavailable. Please sign in again." });
    }
    req.user = { id: user.id, role: user.role, name: user.name, email: user.email, verificationStatus: user.verificationStatus };
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError")
      return res.status(401).json({ success: false, message: "Session expired or invalid. Please sign in again." });
    console.error("Auth middleware error:", error);
    return res.status(500).json({ success: false, message: "Authentication service unavailable." });
  }
};
