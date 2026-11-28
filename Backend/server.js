
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

// =====================================
// DATABASE
// =====================================

const connectDB = require("./src/config/db");

// =====================================
// AUTHENTICATION ROUTES
// Includes Forgot & Reset Password
// =====================================

const authRoutes = require("./src/routes/authRoutes");

// =====================================
// EXISTING ROUTES
// =====================================

const dashboardRoutes = require("./src/routes/dashboardRoutes");
const profileRoutes = require("./src/routes/profileRoutes");
const postRoutes = require("./src/routes/postRoutes");
const alumniRoutes = require("./src/routes/alumniRoutes");
const connectionRoutes = require("./src/routes/connectionRoutes");
const projectRoutes = require("./src/routes/projectRoutes");
const achievementRoutes = require("./src/routes/achievementRoutes");

// =====================================
// CHAT ROUTES & SOCKET
// =====================================

const chatRoutes = require("./src/routes/chatRoutes");
const setupChatSocket = require("./src/config/chatSocket");

// =====================================
// JOBS, CAMPUS BUZZ & EVENTS
// =====================================

const jobRoutes = require("./src/routes/jobRoutes");
const buzzRoutes = require("./src/routes/buzzRoutes");
const eventRoutes = require("./src/routes/eventRoutes");

// =====================================
// SAVED ITEMS, SETTINGS & HELP SUPPORT
// =====================================

const utilityRoutes = require("./src/routes/utilityRoutes");

// =====================================
// ANNOUNCEMENTS
// =====================================

const announcementRoutes = require(
  "./src/routes/announcementRoutes"
);

// =====================================
// CV GENERATOR / RESUME BUILDER
// =====================================

const resumeRoutes = require("./src/routes/resumeRoutes");

// =====================================
// EXPRESS APP
// =====================================

const app = express();

// =====================================
// UPDATED CORS CONFIGURATION
// =====================================

const allowedOrigins = [
  ...new Set(
    [
      // Vercel Production URL
      "https://nxt-gen-meetup.vercel.app",

      // Current Vercel Deployment URL
      "https://nxt-gen-meetup-p81pawejq-nextgen-meetup.vercel.app",

      // Local Development URLs
      "http://localhost:5173",
      "http://localhost:3000",

      // Additional Render Environment Origins
      ...(process.env.CLIENT_ORIGIN || "").split(","),
    ]
      .map((origin) =>
        origin.trim().replace(/\/+$/, "")
      )
      .filter(Boolean)
  ),
];

// =====================================
// CORS ORIGIN VALIDATION
// =====================================

const isAllowedOrigin = (origin) =>
  !origin || allowedOrigins.includes(origin);

const checkOrigin = (origin, callback) => {
  callback(null, isAllowedOrigin(origin));
};

// =====================================
// CORS OPTIONS
// =====================================

const corsOptions = {
  origin: checkOrigin,

  methods: [
    "GET",
    "POST",
    "PUT",
    "DELETE",
    "PATCH",
    "OPTIONS",
  ],

  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],

  credentials: true,
};

// Application-level CORS middleware
// Automatically handles OPTIONS preflight requests.

app.use(cors(corsOptions));

// =====================================
// BODY PARSER
// =====================================

app.use(express.json({ limit: "2mb" }));

app.use(
  express.urlencoded({
    extended: true,
    limit: "2mb",
  })
);

// =====================================
// CERTIFICATE / UPLOAD FILE SERVING
// =====================================

const uploadsPath = path.join(__dirname, "uploads");

app.use(
  "/uploads",
  express.static(uploadsPath, {
    setHeaders: (res, filePath) => {
      const extension = path
        .extname(filePath)
        .toLowerCase();

      if (extension === ".pdf") {
        res.setHeader(
          "Content-Type",
          "application/pdf"
        );

        res.setHeader(
          "Content-Disposition",
          "inline"
        );
      }

      res.setHeader(
        "X-Content-Type-Options",
        "nosniff"
      );
    },
  })
);

// =====================================
// AUTHENTICATION & PASSWORD RECOVERY
// =====================================

// POST /api/auth/register
// POST /api/auth/login
// POST /api/auth/forgot-password
// POST /api/auth/reset-password
// GET  /api/auth/me

app.use("/api/auth", authRoutes);

// =====================================
// DASHBOARD
// =====================================

app.use("/api/dashboard", dashboardRoutes);

// =====================================
// PROFILE
// =====================================

app.use("/api/profile", profileRoutes);

// =====================================
// POSTS
// =====================================

app.use("/api/posts", postRoutes);

// =====================================
// ALUMNI
// =====================================

app.use("/api/alumni", alumniRoutes);

// =====================================
// CONNECTIONS
// =====================================

app.use("/api/connections", connectionRoutes);

// =====================================
// PROJECTS
// =====================================

app.use("/api/projects", projectRoutes);

// =====================================
// ACHIEVEMENTS
// =====================================

app.use("/api/achievements", achievementRoutes);

// =====================================
// CHAT
// =====================================

app.use("/api/chat", chatRoutes);

// =====================================
// JOBS & INTERNSHIPS
// =====================================

app.use("/api/jobs", jobRoutes);

// =====================================
// CAMPUS BUZZ
// =====================================

app.use("/api/buzz", buzzRoutes);

// =====================================
// EVENTS & MEETUPS
// =====================================

app.use("/api/events", eventRoutes);

// =====================================
// ANNOUNCEMENTS
// =====================================

app.use("/api/announcements", announcementRoutes);

// =====================================
// CV GENERATOR / RESUME BUILDER
// =====================================

app.use("/api/resumes", resumeRoutes);

// =====================================
// SAVED ITEMS, SETTINGS & HELP SUPPORT
// =====================================

// GET    /api/saved-items
// POST   /api/saved-items
// PATCH  /api/saved-items/:id
// DELETE /api/saved-items/:id

// GET    /api/settings
// PUT    /api/settings/profile
// PUT    /api/settings/preferences
// PUT    /api/settings/password

// GET    /api/support/tickets
// POST   /api/support/tickets

app.use("/api", utilityRoutes);

// =====================================
// API HEALTH CHECK
// =====================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "NextGen Meetup API is running",
    application: "NextGen Meetup",
  });
});

// =====================================
// API 404 HANDLER
// =====================================

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(err.status || 500).json({
    success: false,

    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});

// =====================================
// HTTP SERVER
// =====================================

const server = http.createServer(app);

// =====================================
// UPDATED SOCKET.IO SERVER
// =====================================

const io = new Server(server, {
  // Apply origin validation to WebSocket
  // connections and HTTP polling.

  allowRequest: (req, callback) => {
    callback(
      null,
      isAllowedOrigin(req.headers.origin)
    );
  },

  cors: {
    origin: checkOrigin,

    methods: [
      "GET",
      "POST",
    ],

    credentials: true,
  },
});

// Socket.IO available in controllers

app.set("io", io);

// Register existing chat socket handlers

setupChatSocket(io);

// =====================================
// SERVER CONFIGURATION
// =====================================

const PORT = Number(process.env.PORT) || 5000;

// =====================================
// ENVIRONMENT VALIDATION
// =====================================

if (
  !process.env.JWT_SECRET ||
  process.env.JWT_SECRET.length < 32 ||
  !process.env.MONGO_URI
) {
  console.error(
    "Configure MONGO_URI and a JWT_SECRET of at least 32 characters."
  );

  process.exit(1);
}

// =====================================
// PASSWORD RECOVERY CONFIGURATION CHECK
// =====================================

const recoveryConfigured = Boolean(
  process.env.PASSWORD_RESET_SECRET &&
  process.env.PASSWORD_RESET_SECRET.length >= 32 &&
  process.env.PASSWORD_RESET_SECRET !== process.env.JWT_SECRET &&
  process.env.FRONTEND_URL &&
  process.env.SMTP_HOST &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS
);

if (!recoveryConfigured) {
  console.warn(
    "Warning: Password recovery configuration is incomplete."
  );

  console.warn(
    "Check PASSWORD_RESET_SECRET, FRONTEND_URL and SMTP settings in .env."
  );
}

// =====================================
// DATABASE CONNECTION & SERVER START
// =====================================

connectDB()
  .then(() => {
    server.listen(PORT, "0.0.0.0", () => {
      console.log("================================");
      console.log("NextGen Meetup Backend Started");
      console.log("================================");

      console.log(`Server: http://localhost:${PORT}`);
      console.log("MongoDB connected");
      console.log("Socket.IO real-time chat enabled");

      console.log("--------------------------------");
      console.log("Authentication routes enabled");

      if (recoveryConfigured) {
        console.log(
          "Password recovery configuration present"
        );
      } else {
        console.log(
          "Password recovery configuration incomplete"
        );
      }

      console.log("--------------------------------");

      console.log("Dashboard routes enabled");
      console.log("Profile routes enabled");
      console.log("Community Feed routes enabled");
      console.log("Alumni Directory routes enabled");
      console.log("Connection routes enabled");
      console.log("Projects routes enabled");
      console.log("Achievements routes enabled");
      console.log("Chat routes enabled");
      console.log("Jobs & Internships routes enabled");
      console.log("Campus Buzz routes enabled");
      console.log("Events & Meetups routes enabled");
      console.log("Announcements routes enabled");
      console.log("CV Generator / Resume routes enabled");
      console.log("Saved Items routes enabled");
      console.log("Settings routes enabled");
      console.log("Help & Support routes enabled");

      console.log("--------------------------------");

      console.log("Certificate file serving enabled");

      console.log(
        `Uploads: http://localhost:${PORT}/uploads`
      );

      console.log("================================");
    });
  })
  .catch((error) => {
    console.error(
      "Failed to start NextGen Meetup server:",
      error
    );

    process.exit(1);
  });
