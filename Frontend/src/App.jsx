
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ===============================
// PUBLIC PAGES
// ===============================
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";

// ===============================
// PASSWORD RECOVERY
// ===============================
import {
  ForgotPassword,
  ResetPassword,
} from "./pages/PasswordRecovery";

// ===============================
// MAIN PAGES
// ===============================
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/profile";
import MyCollege from "./pages/MyCollege";
import Feed from "./pages/Feed";

// ===============================
// NETWORKING
// ===============================
import Alumni from "./pages/Alumni";
import ConnectionRequests from "./pages/ConnectionRequests";
import MyNetwork from "./pages/MyNetwork";
import Chat from "./pages/Chat";

// ===============================
// CAREER & PROJECTS
// ===============================
import Jobs from "./pages/Jobs";
import Projects from "./pages/Projects";
import Achievements from "./pages/Achievements";
import CVGenerator from "./pages/CVGenerator";

// ===============================
// COMMUNITY
// ===============================
import CampusBuzz from "./pages/CampusBuzz";
import Events from "./pages/Events";
import Announcements from "./pages/Announcements";

// ===============================
// SAVED ITEMS, SETTINGS & SUPPORT
// ===============================
import SavedItems from "./pages/SavedItems";
import Settings from "./pages/Settings";
import HelpSupport from "./pages/HelpSupport";

// ===============================
// PROTECTED ROUTE
// ===============================
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// ===============================
// APP COMPONENT
// ===============================
function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}

        <Route
          path="/"
          element={<Landing />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        {/* ================= FORGOT PASSWORD ================= */}

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* ================= RESET PASSWORD ================= */}

        <Route
          path="/reset-password"
          element={<ResetPassword />}
        />

        {/* ================= DASHBOARD ================= */}

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ================= PROFILE ================= */}

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* ================= MY COLLEGE ================= */}

        <Route
          path="/college"
          element={
            <ProtectedRoute>
              <MyCollege />
            </ProtectedRoute>
          }
        />

        {/* ================= COMMUNITY FEED ================= */}

        <Route
          path="/feed"
          element={
            <ProtectedRoute>
              <Feed />
            </ProtectedRoute>
          }
        />

        {/* ================= ALUMNI DIRECTORY ================= */}

        <Route
          path="/alumni"
          element={
            <ProtectedRoute>
              <Alumni />
            </ProtectedRoute>
          }
        />

        {/* ================= CONNECTION REQUESTS ================= */}

        <Route
          path="/connection-requests"
          element={
            <ProtectedRoute>
              <ConnectionRequests />
            </ProtectedRoute>
          }
        />

        {/* ================= MY NETWORK ================= */}

        <Route
          path="/my-network"
          element={
            <ProtectedRoute>
              <MyNetwork />
            </ProtectedRoute>
          }
        />

        {/* ================= CHAT ================= */}

        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <Chat />
            </ProtectedRoute>
          }
        />

        {/* ================= JOBS & INTERNSHIPS ================= */}

        <Route
          path="/jobs"
          element={
            <ProtectedRoute>
              <Jobs />
            </ProtectedRoute>
          }
        />

        {/* ================= PROJECTS ================= */}

        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Projects />
            </ProtectedRoute>
          }
        />

        {/* ================= ACHIEVEMENTS ================= */}

        <Route
          path="/achievements"
          element={
            <ProtectedRoute>
              <Achievements />
            </ProtectedRoute>
          }
        />

        {/* ================= CV GENERATOR ================= */}

        <Route
          path="/cv-generator"
          element={
            <ProtectedRoute>
              <CVGenerator />
            </ProtectedRoute>
          }
        />

        {/* ================= CAMPUS BUZZ ================= */}

        <Route
          path="/campus-buzz"
          element={
            <ProtectedRoute>
              <CampusBuzz />
            </ProtectedRoute>
          }
        />

        {/* ================= EVENTS & MEETUPS ================= */}

        <Route
          path="/events"
          element={
            <ProtectedRoute>
              <Events />
            </ProtectedRoute>
          }
        />

        {/* ================= ANNOUNCEMENTS ================= */}

        <Route
          path="/announcements"
          element={
            <ProtectedRoute>
              <Announcements />
            </ProtectedRoute>
          }
        />

        {/* ================= SAVED ITEMS ================= */}

        <Route
          path="/saved-items"
          element={
            <ProtectedRoute>
              <SavedItems />
            </ProtectedRoute>
          }
        />

        {/* ================= SETTINGS ================= */}

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* ================= HELP & SUPPORT ================= */}

        <Route
          path="/help-support"
          element={
            <ProtectedRoute>
              <HelpSupport />
            </ProtectedRoute>
          }
        />

        {/* ================= FALLBACK ROUTE ================= */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
