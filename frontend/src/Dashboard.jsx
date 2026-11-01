
import { useEffect, useState } from "react";

import {
  Avatar,
  Box,
  Button,
  CssBaseline,
  Divider,
  Paper,
  ThemeProvider,
  Typography,
  createTheme
} from "@mui/material";

import {
  ShieldOutlined,
  DashboardOutlined,
  SchoolOutlined,
  QuizOutlined,
  BarChartOutlined,
  PersonOutlined,
  LogoutOutlined,
  ArrowForwardRounded,
  MenuRounded,
  CloseRounded,
  WorkspacePremiumOutlined,
  TrendingUpRounded,
  CheckCircleOutlineRounded
} from "@mui/icons-material";

import Trainings from "./Trainings";
import MyResults from "./MyResults";
import MyProfile from "./MyProfile";
import { loadLearning } from "./learningApi.js";

import "./Dashboard.css";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#2563eb" },
    background: {
      default: "#f6f8fc",
      paper: "#ffffff"
    },
    text: {
      primary: "#15243b",
      secondary: "#718096"
    }
  },
  typography: {
    fontFamily: "Inter, Segoe UI, Arial, sans-serif",
    button: { textTransform: "none" }
  },
  shape: { borderRadius: 12 }
});

const navigation = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: DashboardOutlined
  },
  {
    id: "trainings",
    label: "My Trainings",
    icon: SchoolOutlined
  },
  {
    id: "quiz",
    label: "Security Quiz",
    icon: QuizOutlined
  },
  {
    id: "results",
    label: "My Results",
    icon: BarChartOutlined
  },
  {
    id: "profile",
    label: "My Profile",
    icon: PersonOutlined
  }
];

const LEVELS = [
  {
    id: "beginner",
    name: "Beginner",
    color: "#2563eb",
    background: "#eff6ff"
  },
  {
    id: "intermediate",
    name: "Intermediate",
    color: "#0891b2",
    background: "#ecfeff"
  },
  {
    id: "advanced",
    name: "Advanced",
    color: "#7c3aed",
    background: "#f5f3ff"
  }
];

export default function Dashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [learning, setLearning] = useState(null);
  const [learningLoading, setLearningLoading] = useState(true);
  const [learningError, setLearningError] = useState("");

  // Refresh dashboard statistics whenever the user
  // returns to the Dashboard page.
  useEffect(() => {
    if (activePage !== "dashboard") return;

    let cancelled = false;

    async function fetchLearning() {
      setLearningLoading(true);
      setLearningError("");

      try {
        const result = await loadLearning();

        if (!cancelled) {
          setLearning(result);
        }
      } catch (error) {
        if (!cancelled) {
          setLearningError(
            error?.message || "Unable to load learning progress."
          );
        }
      } finally {
        if (!cancelled) {
          setLearningLoading(false);
        }
      }
    }

    fetchLearning();

    return () => {
      cancelled = true;
    };
  }, [activePage]);

  if (!user) {
    return (
      <div className="loading-screen">
        Loading profile...
      </div>
    );
  }

  const fullName = user.full_name || "User";
  const firstName = fullName.split(" ")[0];
  const initial = firstName.charAt(0).toUpperCase();

  function navigate(page) {
    setActivePage(page);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const attempts = Array.isArray(learning?.attempts)
    ? learning.attempts
    : [];

  const completed = learning?.completed || {};
  const passedLevels = learning?.passedLevels || {};
  const levelProgress = learning?.levelProgress || {};

  const passedCount = LEVELS.filter(
    (level) => Boolean(passedLevels[level.id])
  ).length;

  const totalLessons = LEVELS.reduce(
    (sum, level) =>
      sum + (levelProgress[level.id]?.total ?? 18),
    0
  );

  const completedLessons = LEVELS.reduce(
    (sum, level) =>
      sum + (levelProgress[level.id]?.completed ?? 0),
    0
  );

  // Every module contains 3 lessons.
  // Count only modules with all 3 completed.
  const completedByCourse = {};

  Object.entries(completed).forEach(([key, value]) => {
    if (!value) return;

    const separator = key.lastIndexOf(":");
    if (separator < 0) return;

    const courseId = key.slice(0, separator);
    const lessonIndex = Number(key.slice(separator + 1));

    if (!Number.isInteger(lessonIndex)) return;

    if (!completedByCourse[courseId]) {
      completedByCourse[courseId] = new Set();
    }

    completedByCourse[courseId].add(lessonIndex);
  });

  const completedCourses = Object.values(
    completedByCourse
  ).filter((indices) => indices.size === 3).length;

  const bestScore = attempts.length
    ? Math.max(...attempts.map((a) => Number(a.score) || 0))
    : null;

  const quizAverage = attempts.length
    ? Math.round(
        attempts.reduce(
          (sum, a) => sum + (Number(a.score) || 0),
          0
        ) / attempts.length
      )
    : null;

  const metrics = [
    {
      title: "Completed Courses",
      value: learning ? `${completedCourses} / 18` : "—",
      detail: learning
        ? `${completedLessons} lessons verified`
        : "Loading training data",
      icon: SchoolOutlined,
      color: "#2563eb",
      bg: "#eff6ff"
    },
    {
      title: "Security Score",
      value: bestScore === null ? "—" : `${bestScore}%`,
      detail:
        bestScore === null
          ? "Assessment pending"
          : "Best level assessment",
      icon: ShieldOutlined,
      color: "#0891b2",
      bg: "#ecfeff"
    },
    {
      title: "Quiz Average",
      value: quizAverage === null ? "—" : `${quizAverage}%`,
      detail: attempts.length
        ? `${attempts.length} recorded exam attempts`
        : "No assessment results yet",
      icon: TrendingUpRounded,
      color: "#7c3aed",
      bg: "#f5f3ff"
    },
    {
      title: "Certificates",
      value: learning ? `${passedCount} / 3` : "—",
      detail: "Eligible level certificates",
      icon: WorkspacePremiumOutlined,
      color: "#d97706",
      bg: "#fffbeb"
    }
  ];

  const overallPercent = totalLessons > 0
    ? Math.round((completedLessons / totalLessons) * 100)
    : 0;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box className="app-shell sidebar-auto">
        {mobileOpen && (
          <div
            className="mobile-overlay"
            onClick={() => setMobileOpen(false)}
          />
        )}

        {/* SIDEBAR */}
        <aside
          className={`app-sidebar ${
            mobileOpen ? "open" : ""
          }`}
          aria-label="Main sidebar"
        >
          <div className="brand">
            <span className="brand-monogram" aria-hidden="true">SA</span>
            <div className="brand-text">
                <span>Security Awareness</span>
            </div>
            <button
              type="button"
              className="close-menu"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <CloseRounded fontSize="small" />
            </button>
          </div>

          <p className="nav-caption">WORKSPACE</p>

          <nav
            className="nav-list"
            aria-label="Main navigation"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  type="button"
                  key={item.id}
                  className={`nav-item ${
                    activePage === item.id
                      ? "selected"
                      : ""
                  }`}
                  title={item.label}
                  aria-label={item.label}
                  aria-current={
                    activePage === item.id
                      ? "page"
                      : undefined
                  }
                  onClick={() => navigate(item.id)}
                >
                  <Icon fontSize="small" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <Divider
              sx={{
                borderColor: "#334155",
                mb: 2
              }}
            />

            <div className="sidebar-user">
              <Avatar
                sx={{
                  bgcolor: "#2563eb",
                  width: 38,
                  height: 38
                }}
              >
                {initial}
              </Avatar>

              <div className="sidebar-user-info">
                <strong>{fullName}</strong>
                <span>{user.role || "user"}</span>
              </div>
            </div>

            <button
              type="button"
              className="logout-button"
              title="Sign out"
              aria-label="Sign out"
              onClick={onLogout}
            >
              <LogoutOutlined fontSize="small" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="app-main">
          <button
            type="button"
            className="mobile-floating-menu"
            onClick={() => setMobileOpen(true)}
            aria-label="Open sidebar"
          >
            <MenuRounded />
          </button>

          <div className="page-content">

            {/* DASHBOARD HOME */}
            {activePage === "dashboard" && (
              <>
                <section className="welcome-hero">
                  <div className="hero-copy">
                    <p className="hero-eyebrow">
                      SECURITY AWARENESS PLATFORM
                    </p>

                    <h2>
                      Welcome back, {firstName}.
                    </h2>

                    <p>
                      Build stronger security habits through
                      practical training and knowledge
                      assessments.
                    </p>

                    <Button
                      variant="contained"
                      endIcon={<ArrowForwardRounded />}
                      onClick={() => navigate("trainings")}
                      sx={{
                        mt: 2.5,
                        px: 2.5,
                        bgcolor: "white",
                        color: "#1d4ed8",
                        "&:hover": {
                          bgcolor: "#eff6ff"
                        }
                      }}
                    >
                      Explore Learning
                    </Button>
                  </div>

                  <div
                    className="hero-art"
                    aria-hidden="true"
                  >
                    <div className="hero-orbit">
                      <ShieldOutlined
                        sx={{ fontSize: 64 }}
                      />
                    </div>
                  </div>
                </section>

                {/* REAL DATABASE METRICS */}
                <section
                  className="metrics-grid"
                  aria-label="Learning metrics"
                >
                  {metrics.map((metric) => {
                    const Icon = metric.icon;

                    return (
                      <Paper
                        key={metric.title}
                        className="metric-card"
                      >
                        <div
                          className="metric-icon"
                          style={{
                            background: metric.bg,
                            color: metric.color
                          }}
                        >
                          <Icon />
                        </div>

                        <div className="metric-value">
                          {learningLoading && !learning
                            ? "..."
                            : metric.value}
                        </div>

                        <div className="metric-label">
                          {metric.title}
                        </div>

                      </Paper>
                    );
                  })}
                </section>

                {learningError && (
                  <div
                    role="alert"
                    style={{
                      padding: "11px 15px",
                      marginBottom: 15,
                      background: "#fff1f2",
                      borderRadius: 10,
                      color: "#b91c1c",
                      fontSize: 13
                    }}
                  >
                    Could not refresh learning statistics:
                    {" "}{learningError}
                  </div>
                )}

                {/* LIVE LEARNING ROADMAP — no duplicate Quick Actions */}
                <section className="learning-roadmap-card" aria-label="Learning roadmap">
                  <div className="roadmap-heading">
                    <div>
                      <p className="roadmap-eyebrow">YOUR LEARNING JOURNEY</p>
                      <h2>Learning Roadmap</h2>
                      <p className="roadmap-subtitle">Three levels. One path to stronger security skills.</p>
                    </div>
                    <div className="roadmap-donut" style={{ "--progress": `${overallPercent}%` }}>
                      <div className="roadmap-donut-inner">
                        <strong>{overallPercent}%</strong>
                        <small>Complete</small>
                      </div>
                    </div>
                  </div>

                  {learningLoading && !learning ? (
                    <p className="roadmap-loading">Loading your progress...</p>
                  ) : (
                    <>
                      <div className="roadmap-summary">
                        <span><strong>{completedLessons}</strong> / {totalLessons} lessons completed</span>
                        <span><strong>{passedCount}</strong> / 3 levels passed</span>
                      </div>
                      <div className="roadmap-track" role="progressbar" aria-label="Overall learning progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallPercent}>
                        <div style={{ width: `${overallPercent}%` }} />
                      </div>
                      <div className="roadmap-levels">
                        {LEVELS.map((level, index) => {
                          const count = Number(levelProgress[level.id]?.completed || 0);
                          const total = Number(levelProgress[level.id]?.total ?? 18);
                          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                          const passed = Boolean(passedLevels[level.id]);
                          const unlocked = index === 0 || Boolean(passedLevels[LEVELS[index - 1].id]);
                          const status = passed ? "Completed" : unlocked ? "In progress" : "Locked";
                          return (
                            <div key={level.id} className={`roadmap-level ${passed ? "is-done" : unlocked ? "is-active" : "is-locked"}`}>
                              <div className="roadmap-step">
                                {passed ? <CheckCircleOutlineRounded fontSize="small" /> : String(index + 1).padStart(2, "0")}
                              </div>
                              <div className="roadmap-level-body">
                                <div className="roadmap-level-top">
                                  <h3>{level.name}</h3>
                                  <span className="roadmap-status">{status}</span>
                                </div>
                                <div className="roadmap-level-count"><strong>{count}</strong> / {total} lessons</div>
                                <div className="roadmap-mini-track" role="progressbar" aria-label={`${level.name} completion`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                                  <div style={{ width: `${pct}%`, background: level.color }} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="roadmap-footer">
                        <Button variant="contained" endIcon={<ArrowForwardRounded />} onClick={() => navigate("trainings")}>Continue Learning</Button>
                        <Button variant="text" onClick={() => navigate("results")}>View Detailed Results</Button>
                      </div>
                    </>
                  )}
                </section>
              </>
            )}

            {/* TRAININGS */}
            {activePage === "trainings" && (
              <Trainings
                onBack={() => navigate("dashboard")}
              />
            )}

            {/* RESULTS */}
            {activePage === "results" && (
              <MyResults
                onGoToTrainings={() =>
                  navigate("trainings")
                }
              />
            )}

            {/* PROFILE */}
            {activePage === "profile" && (
              <MyProfile
                user={user}
                onGoToTrainings={() => navigate("trainings")}
                onGoToResults={() => navigate("results")}
              />
            )}

            {/* SECURITY QUIZ PLACEHOLDER */}
            {activePage === "quiz" && (
              <Paper className="standalone-panel">
                <div className="empty-icon">
                  <QuizOutlined />
                </div>

                <Typography
                  variant="h5"
                  fontWeight={700}
                  mt={3}
                >
                  Security Quiz
                </Typography>

                <Typography
                  color="text.secondary"
                  mt={1}
                >
                  Level assessments are available
                  inside My Trainings after completing
                  the required lessons.
                </Typography>

                <Button
                  variant="outlined"
                  onClick={() => navigate("trainings")}
                  sx={{ mt: 3 }}
                >
                  View Trainings
                </Button>
              </Paper>
            )}

          </div>
        </main>
      </Box>
    </ThemeProvider>
  );
}
