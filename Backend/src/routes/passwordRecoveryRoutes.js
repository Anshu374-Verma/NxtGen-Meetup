
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("node:crypto");
const nodemailer = require("nodemailer");
const { rateLimit } = require("express-rate-limit");

const User = require("../models/User");

const router = express.Router();

// =====================================
// RATE LIMITING
// =====================================

const requestLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const resetLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many attempts. Please try again later.",
  },
});

// =====================================
// PASSWORD RESET SECRET
// =====================================

function getResetSecret() {
  const secret = process.env.PASSWORD_RESET_SECRET;

  if (
    !secret ||
    secret.length < 32 ||
    secret === process.env.JWT_SECRET
  ) {
    throw new Error(
      "Configure a separate PASSWORD_RESET_SECRET."
    );
  }

  return secret;
}

// =====================================
// PASSWORD VERSION
// Prevent reuse of reset links
// =====================================

function passwordVersion(hash, secret) {
  return crypto
    .createHmac("sha256", secret)
    .update(hash)
    .digest("hex");
}

// =====================================
// EMAIL CONFIGURATION
// =====================================

function getMailConfig() {
  const {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_USER,
    SMTP_PASS,
    FRONTEND_URL,
  } = process.env;

  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !FRONTEND_URL
  ) {
    throw new Error(
      "SMTP or FRONTEND_URL configuration is missing."
    );
  }

  const port = Number(SMTP_PORT || 587);
  const base = new URL(FRONTEND_URL);

  if (
    base.protocol !== "https:" &&
    !(
      base.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(base.hostname)
    )
  ) {
    throw new Error(
      "Use HTTPS for FRONTEND_URL in production."
    );
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465,

    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },

    connectionTimeout: 10000,
    socketTimeout: 15000,
  });

  return {
    transporter,
    base,
    sender: SMTP_USER,
  };
}

// =====================================
// FORGOT PASSWORD
// POST /api/auth/forgot-password
// =====================================

router.post(
  "/forgot-password",
  requestLimit,
  async (req, res) => {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address.",
      });
    }

    try {
      const secret = getResetSecret();

      const {
        transporter,
        base,
        sender,
      } = getMailConfig();

      // FIND REGISTERED USER

      const user = await User.findOne({
        email,
      }).select("+password");

      if (user) {
        // GENERATE SECURE RESET TOKEN

        const token = jwt.sign(
          {
            purpose: "password-reset",

            pv: passwordVersion(
              user.password,
              secret
            ),
          },
          secret,
          {
            algorithm: "HS256",
            subject: String(user._id),
            audience: "nextgen-password-reset",
            expiresIn: "15m",
            jwtid: crypto.randomUUID(),
          }
        );

        // CREATE PASSWORD RESET LINK

        const resetLink = new URL(
          "/reset-password",
          base
        );

        resetLink.hash = new URLSearchParams({
          token,
        }).toString();

        // SEND RESET EMAIL

        try {
          await transporter.sendMail({
            from: {
              name: "NextGen Meetup",
              address: sender,
            },

            to: user.email,

            subject:
              "Reset your NextGen Meetup password",

            text: `
Hello,

We received a request to reset your
NextGen Meetup account password.

Open the following link to reset your password:

${resetLink.href}

This link will expire in 15 minutes.

If you did not request a password reset,
you can safely ignore this email.

Regards,
NextGen Meetup Support Team
            `,
          });

        } catch (mailError) {
          console.error(
            "Password reset mail delivery failed:",
            mailError.code || "SMTP error"
          );
        }
      }

      // SAME RESPONSE FOR REGISTERED AND
      // UNREGISTERED EMAIL ADDRESSES

      return res.status(200).json({
        success: true,
        message:
          "If an account exists for this email, a password reset link will be sent.",
      });

    } catch (error) {
      console.error(
        "Forgot Password Error:",
        error.code || error.message
      );

      return res.status(503).json({
        success: false,
        message:
          "Password recovery is temporarily unavailable.",
      });
    }
  }
);

// =====================================
// RESET PASSWORD
// POST /api/auth/reset-password
// =====================================

router.post(
  "/reset-password",
  resetLimit,
  async (req, res) => {
    const { token, password } = req.body || {};

    function invalidLink() {
      return res.status(400).json({
        success: false,
        message:
          "Reset link is invalid, expired or already used. Request a new one.",
      });
    }

    // VALIDATE TOKEN

    if (
      typeof token !== "string" ||
      !token ||
      token.length > 4096
    ) {
      return invalidLink();
    }

    // VALIDATE PASSWORD

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters and at most 72 UTF-8 bytes.",
      });
    }

    try {
      const secret = getResetSecret();

      let decoded;

      // VERIFY TOKEN

      try {
        decoded = jwt.verify(token, secret, {
          algorithms: ["HS256"],
          audience: "nextgen-password-reset",
        });

      } catch {
        return invalidLink();
      }

      // VERIFY TOKEN PURPOSE

      if (
        decoded.purpose !== "password-reset" ||
        typeof decoded.sub !== "string" ||
        !/^[a-f0-9]{24}$/i.test(decoded.sub) ||
        typeof decoded.pv !== "string"
      ) {
        return invalidLink();
      }

      // FIND USER

      const user = await User.findById(
        decoded.sub
      ).select("+password");

      if (!user) {
        return invalidLink();
      }

      // CHECK WHETHER LINK WAS ALREADY USED

      const currentVersion = passwordVersion(
        user.password,
        secret
      );

      if (currentVersion !== decoded.pv) {
        return invalidLink();
      }

      // HASH NEW PASSWORD

      const hashedPassword = await bcrypt.hash(
        password,
        10
      );

      // UPDATE PASSWORD IN MONGODB
      // Atomic comparison prevents simultaneous reuse.

      const result = await User.updateOne(
        {
          _id: user._id,
          password: user.password,
        },
        {
          $set: {
            password: hashedPassword,
          },
        }
      );

      if (result.modifiedCount !== 1) {
        return invalidLink();
      }

      // SUCCESS RESPONSE

      return res.status(200).json({
        success: true,
        message:
          "Password updated successfully. Please log in.",
      });

    } catch (error) {
      console.error(
        "Reset Password Error:",
        error.code || "Server error"
      );

      return res.status(500).json({
        success: false,
        message:
          "Unable to reset password. Please try again.",
      });
    }
  }
);

module.exports = router;
