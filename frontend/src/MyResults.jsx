
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  SchoolOutlined,
  CheckCircleOutlineRounded,
  LockOutlined,
  HistoryRounded,
  RefreshRounded,
  ArrowForwardRounded,
  CalendarMonthOutlined,
  ShieldOutlined,
} from "@mui/icons-material";

import { loadLearning } from "./learningApi.js";
import CertificatesPanel from "./CertificatesPanel.jsx";
import "./MyResults.css";

const LEVELS = [
  {
    id: "beginner",
    name: "Foundation",
    label: "Beginner",
    number: "01",
    threshold: 70,
    accent: "blue",
    certificate: "Cybersecurity Awareness Foundation",
  },
  {
    id: "intermediate",
    name: "Practitioner",
    label: "Intermediate",
    number: "02",
    threshold: 75,
    accent: "cyan",
    certificate: "Cybersecurity Awareness Practitioner",
  },
  {
    id: "advanced",
    name: "Specialist",
    label: "Advanced",
    number: "03",
    threshold: 80,
    accent: "purple",
    certificate: "Advanced Cybersecurity Awareness Specialist",
  },
];

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function ProgressBar({ value }) {
  const safeValue = Math.min(
    100,
    Math.max(0, Number(value) || 0)
  );

  return (
    <div
      className="mr-progress-track"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safeValue}
    >
      <span style={{ width: `${safeValue}%` }} />
    </div>
  );
}

export default function MyResults({ onGoToTrainings }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await loadLearning();
      setData(response);
    } catch (err) {
      setError(
        err?.message ||
        "Unable to load your results."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const attempts = useMemo(() => {
    const rows = Array.isArray(data?.attempts)
      ? data.attempts
      : [];

    return [...rows].sort(
      (a, b) =>
        new Date(b.submittedAt || 0).getTime() -
        new Date(a.submittedAt || 0).getTime()
    );
  }, [data]);

  const passedLevels = data?.passedLevels || {};
  const levelProgress = data?.levelProgress || {};

  if (loading && !data) {
    return (
      <main className="mr-page">
        <div className="mr-state">
          <div className="mr-spinner" />
          <h2>Loading your results</h2>
          <p>
            Retrieving your learning records securely.
          </p>
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="mr-page">
        <div className="mr-state">
          <ShieldOutlined
            sx={{
              fontSize: 40,
              color: "#2563eb",
            }}
          />

          <h2>Results unavailable</h2>
          <p>{error}</p>

          <button
            type="button"
            className="mr-button-primary"
            onClick={refresh}
          >
            <RefreshRounded fontSize="small" />
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="mr-page">

      {error && (
        <div className="mr-inline-error" role="alert">{error}</div>
      )}

      {/* LEVEL PROGRESS */}
      <section className="mr-section">
        <div className="mr-section-heading">
          <div>
            <span className="mr-eyebrow">LEARNING RECORD</span>

            <h2>Level Progress</h2>

            <p>
              Your progress through the three training stages.
            </p>
          </div>
        </div>

        <div className="mr-levels">
          {LEVELS.map((level, index) => {
            const progress =
              levelProgress[level.id] || {};

            const completed =
              progress.completed || 0;

            const total =
              progress.total || 18;

            const percent = total
              ? Math.round(
                  (completed / total) * 100
                )
              : 0;

            const passed = Boolean(
              passedLevels[level.id]
            );

            const unlocked =
              index === 0 ||
              Boolean(
                passedLevels[LEVELS[index - 1].id]
              );

            const bestLevelAttempt = attempts
              .filter(
                (item) => item.level === level.id
              )
              .reduce(
                (best, item) =>
                  !best || item.score > best.score
                    ? item
                    : best,
                null
              );

            const statusLabel = passed
              ? "Passed"
              : unlocked
              ? "In progress"
              : "Locked";

            return (
              <article
                key={level.id}
                className={`mr-level-card mr-${level.accent}`}
              >
                <div className="mr-level-head">

                  <div className="mr-level-symbol">
                    {passed ? (
                      <CheckCircleOutlineRounded />
                    ) : unlocked ? (
                      <SchoolOutlined />
                    ) : (
                      <LockOutlined />
                    )}
                  </div>

                  <span
                    className={`mr-status ${
                      passed
                        ? "is-passed"
                        : unlocked
                        ? "is-progress"
                        : "is-locked"
                    }`}
                  >
                    {statusLabel}
                  </span>

                </div>

                <span className="mr-level-number">
                  LEVEL {level.number}
                </span>

                <h3>
                  {level.name}
                </h3>

                <p>
                  {level.label} · Pass mark{" "}
                  {level.threshold}%
                </p>

                <div className="mr-level-progress-line">
                  <span>
                    Lessons verified
                  </span>

                  <strong>
                    {completed} / {total}
                  </strong>
                </div>

                <ProgressBar value={percent} />

                <div className="mr-level-footer">
                  <span>
                    Best assessment
                  </span>

                  <strong>
                    {bestLevelAttempt
                      ? `${bestLevelAttempt.score}%`
                      : "Not taken"}
                  </strong>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* EXAM HISTORY */}
      <section className="mr-section">
        <div className="mr-section-heading">
          <div>
            <span className="mr-eyebrow">
              ASSESSMENT RECORDS
            </span>

            <h2>Exam History</h2>

            <p>
              All recorded attempts, including
              unsuccessful attempts and retakes.
            </p>
          </div>

          <span className="mr-history-count">
            <HistoryRounded fontSize="small" />
            {attempts.length} attempts
          </span>
        </div>

        <div className="mr-history-card">
          {attempts.length === 0 ? (
            <div className="mr-empty">
              <HistoryRounded
                sx={{ fontSize: 36 }}
              />

              <h3>No exam attempts yet</h3>

              <p>
                Your assessment history will appear
                after you submit your first level exam.
              </p>
            </div>
          ) : (
            <div className="mr-table-scroll">
              <table className="mr-table">
                <thead>
                  <tr>
                    <th>LEVEL</th>
                    <th>DATE</th>
                    <th>CORRECT</th>
                    <th>SCORE</th>
                    <th>RESULT</th>
                  </tr>
                </thead>

                <tbody>
                  {attempts.map((attempt) => {
                    const level = LEVELS.find(
                      (item) =>
                        item.id === attempt.level
                    );

                    return (
                      <tr key={attempt.id}>

                        <td>
                          <div className="mr-table-level">
                            <span className="mr-table-level-icon">
                              <ShieldOutlined fontSize="small" />
                            </span>

                            <strong>
                              {level?.label ||
                                attempt.level}
                            </strong>
                          </div>
                        </td>

                        <td>
                          <span className="mr-date">
                            <CalendarMonthOutlined
                              fontSize="inherit"
                            />

                            {formatDate(
                              attempt.submittedAt
                            )}
                          </span>
                        </td>

                        <td>
                          {attempt.correctCount} /{" "}
                          {attempt.total}
                        </td>

                        <td>
                          <strong className="mr-score-text">
                            {attempt.score}%
                          </strong>
                        </td>

                        <td>
                          <span
                            className={`mr-result-pill ${
                              attempt.passed
                                ? "is-passed"
                                : "is-failed"
                            }`}
                          >
                            {attempt.passed
                              ? "✓ Passed"
                              : "Needs improvement"}
                          </span>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* CERTIFICATES — PDF + QR VERIFICATION */}
      <CertificatesPanel
        passedLevels={passedLevels}
      />

      {/* FOOTER */}
      <footer className="mr-page-footer">
        <span>
          <CheckCircleOutlineRounded fontSize="small" />
          Results loaded from your account records.
        </span>

        {typeof onGoToTrainings === "function" && (
          <button
            type="button"
            className="mr-button-primary"
            onClick={onGoToTrainings}
          >
            Continue Learning
            <ArrowForwardRounded fontSize="small" />
          </button>
        )}
      </footer>

    </main>
  );
}
