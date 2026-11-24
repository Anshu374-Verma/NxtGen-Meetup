const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AcademicIdentity = require("../models/AcademicIdentity");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const mobilePattern = /^[6-9]\d{9}$/;
const safeUser = (user) => ({ id: user.id, name: user.name, email: user.email, role: user.role, verificationStatus: user.verificationStatus });
const createToken = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });

async function registerUser(req, res) {
  try {
    const { name, email, mobile, password, role = "student", university, college, department, batchYear, rollNumber } = req.body || {};
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedMobile = typeof mobile === "string" ? mobile.trim() : "";
    const year = Number(batchYear);
    if (!normalizedName || normalizedName.length > 120 || !emailPattern.test(normalizedEmail) ||
        !mobilePattern.test(normalizedMobile) || typeof password !== "string" || password.length < 8 || password.length > 128 ||
        !["student", "alumni"].includes(role) ||
        ![university, college, department].every(v => typeof v === "string" && v.trim() && v.trim().length <= 150) ||
        !Number.isInteger(year) || year < 1950 || year > new Date().getFullYear() + 6) {
      return res.status(400).json({ success: false, message: "Please provide valid registration details." });
    }
    if (rollNumber !== undefined && (typeof rollNumber !== "string" || rollNumber.length > 60)) {
      return res.status(400).json({ success: false, message: "Invalid roll number." });
    }
    if (await User.exists({ $or: [{ email: normalizedEmail }, { mobile: normalizedMobile }] })) {
      return res.status(409).json({ success: false, message: "Email or mobile already registered." });
    }
    const user = await User.create({ name: normalizedName, email: normalizedEmail, mobile: normalizedMobile,
      password: await bcrypt.hash(password, 12), role });
    try {
      await AcademicIdentity.create({ user: user._id, university: university.trim(), college: college.trim(),
        department: department.trim(), batchYear: year, rollNumber: rollNumber?.trim() || undefined });
    } catch (error) {
      await User.deleteOne({ _id: user._id });
      throw error;
    }
    return res.status(201).json({ success: true, message: "Account created. Please sign in.", user: safeUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: "Email or mobile already registered." });
    console.error("Registration failed:", error);
    return res.status(500).json({ success: false, message: "Registration failed. Please try again." });
  }
}

async function loginUser(req, res) {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }
    if (user.verificationStatus === "rejected") {
      return res.status(403).json({ success: false, message: "This account is restricted. Contact support." });
    }
    return res.json({ success: true, message: "Login successful", token: createToken(user), user: safeUser(user) });
  } catch (error) {
    console.error("Login failed:", error);
    return res.status(500).json({ success: false, message: "Login failed. Please try again." });
  }
}
module.exports = { registerUser, loginUser, safeUser };
