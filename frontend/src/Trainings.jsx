
import { useEffect, useState } from "react";
import {
  ArrowBackRounded,
  ArrowForwardRounded,
  CheckCircleRounded,
  FactCheckOutlined,
  LockOutlined,
  PsychologyOutlined,
  SecurityOutlined,
  ShieldOutlined
} from "@mui/icons-material";

import { COURSES as ORIGINAL_COURSES } from "./TrainingContent.js";

import {
  loadLearning,
  saveLesson,
  loadExam,
  submitExam,
  loadTrainingModules
} from "./learningApi.js";

import "./Trainings.css";
import LevelExam from "./LevelExam.jsx";

// ==========================================
// LEVELS
// ==========================================

const LEVELS = [
  { id: "beginner", name: "Beginner", number: "01", pass: 70 },
  { id: "intermediate", name: "Intermediate", number: "02", pass: 75 },
  { id: "advanced", name: "Advanced", number: "03", pass: 80 }
];

// ==========================================
// PHISHING INVESTIGATION LAB
// Original interactive component
// ==========================================

const LAB_CLUES = [
  {
    id: "domain",
    label: "Lookalike sender domain",
    detail:
      "The sender uses university-support.example.test, not the university's verified domain."
  },
  {
    id: "urgency",
    label: "Artificial 15-minute deadline",
    detail:
      "A countdown pressures recipients to skip independent verification."
  },
  {
    id: "link",
    label: "External sign-in destination",
    detail:
      "The visible destination is verify-account.example.test rather than the official portal."
  },
  {
    id: "credential",
    label: "Request to verify credentials",
    detail:
      "A surprise request to sign in via an unsolicited email is a high-risk action."
  }
];

function EmailInvestigationLab() {
  const [found, setFound] = useState([]);
  const [evaluated, setEvaluated] = useState(false);

  const required = LAB_CLUES.map(c => c.id);
  const score = found.filter(id => required.includes(id)).length;

  function toggle(id) {
    setEvaluated(false);
    setFound(prev =>
      prev.includes(id)
        ? prev.filter(x => x !== id)
        : [...prev, id]
    );
  }

  return (
    <section
      className="investigation-lab"
      aria-label="Interactive phishing analysis lab"
    >
      <div className="lab-heading">
        <div>
          <span className="lab-overline">
            SIMULATION LAB · PHISHING TRIAGE
          </span>
          <h2>Investigate the suspicious message</h2>
          <p>Fictional training data — no real links or credentials.</p>
        </div>

        <span className="lab-score">{score}/4 signals</span>
      </div>

      <div className="lab-layout">
        <div
          className="lab-mail"
          aria-label="Fictional phishing email"
        >
          <div className="lab-mail-bar">
            <span className="lab-mail-dot" />
            TRAINING MAILBOX
            <span className="lab-safe">SIMULATED</span>
          </div>

          <div className="lab-mail-meta">
            <strong>Subject:</strong> Immediate action: university
            account will be disabled
          </div>

          <button
            type="button"
            className={`lab-evidence ${found.includes("domain") ? "marked" : ""
              }`}
            onClick={() => toggle("domain")}
          >
            <strong>From:</strong> IT Helpdesk
            {" <help@university-support.example.test>"}
          </button>

          <div className="lab-mail-body">
            Dear student,
            <br />
            <br />
            Your university account has been flagged for suspension.
          </div>

          <button
            type="button"
            className={`lab-evidence ${found.includes("urgency") ? "marked" : ""
              }`}
            onClick={() => toggle("urgency")}
          >
            You must act within <strong>15 minutes</strong> to avoid
            losing access.
          </button>

          <div className="lab-mail-body">
            To restore access, confirm your student account now:
          </div>

          <button
            type="button"
            className={`lab-evidence lab-fake-link ${found.includes("link") ? "marked" : ""
              }`}
            onClick={() => toggle("link")}
          >
            https://verify-account.example.test/login
          </button>

          <button
            type="button"
            className={`lab-evidence ${found.includes("credential") ? "marked" : ""
              }`}
            onClick={() => toggle("credential")}
          >
            Sign in with your university username and password to
            complete verification.
          </button>

          <div className="lab-mail-body">
            Best regards,
            <br />
            IT Helpdesk
          </div>
        </div>

        <div className="lab-analysis">
          <h3>Threat indicators</h3>

          <p>
            Click the suspicious lines in the email.
            Selected evidence is highlighted.
          </p>

          <div className="lab-signal-list">
            {LAB_CLUES.map(clue => (
              <div
                key={clue.id}
                className={`lab-signal ${found.includes(clue.id) ? "detected" : ""
                  }`}
              >
                <span>
                  {found.includes(clue.id) ? "✓" : "○"}
                </span>

                <div>
                  <strong>{clue.label}</strong>
                  {evaluated && <p>{clue.detail}</p>}
                </div>
              </div>
            ))}
          </div>

          <button
            className="training-primary"
            type="button"
            onClick={() => setEvaluated(true)}
          >
            Analyze evidence
          </button>

          {evaluated && (
            <div className="lab-result" role="status">
              <strong>
                {score === 4
                  ? "Excellent investigation — 4 of 4 signals identified"
                  : `${score} of 4 signals found`}
              </strong>

              <p>
                Safe response: do not use the link. Open the
                university portal independently, verify through
                an official contact, and report the message.
                A familiar logo or HTTPS never proves identity.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ==========================================
// ICONS
// ==========================================

const icons = {
  phishing: SecurityOutlined,
  passwords: LockOutlined,
  social: PsychologyOutlined,
  malware: SecurityOutlined,
  web: LockOutlined,
  network: SecurityOutlined,
  mobile: LockOutlined,
  privacy: SecurityOutlined,
  cloud: LockOutlined,
  ai: PsychologyOutlined,
  incident: SecurityOutlined,
  culture: PsychologyOutlined
};

// ==========================================
// ADAPT ADMIN MODULES
// ==========================================

function adaptAdminCourse(module) {
  const lessons = (module.lessons || []).map((lesson, index) => {
    const body =
      typeof lesson.body === "string"
        ? lesson.body
        : "";

    const sections =
      Array.isArray(lesson.sections) && lesson.sections.length
        ? lesson.sections
        : [
          {
            heading: "Course content",
            body:
              body ||
              "Read the lesson and answer the question below."
          }
        ];

    return {
      ...lesson,
      level: module.level,
      duration: lesson.duration || "12 min",
      objective:
        lesson.objective ||
        module.subtitle ||
        "Understand and apply this security topic.",
      sections,
      signals: Array.isArray(lesson.signals)
        ? lesson.signals
        : [],
      caseTitle: lesson.caseTitle || "Knowledge check",
      case:
        lesson.case ||
        "Apply what you learned in this lesson.",
      options: Array.isArray(lesson.options)
        ? lesson.options
        : [],
      position: Number.isInteger(lesson.position)
        ? lesson.position
        : index,
      answer: undefined,
      fromAdmin: true
    };
  });

  return {
    id: module.id,
    level: module.level,
    title: module.title,
    subtitle: module.subtitle || "",
    category: "CYBERSECURITY",
    tint: "blue",
    duration: `${lessons.length * 12} min`,
    outcomes: [
      module.subtitle ||
      "Complete the training and its knowledge checks."
    ],
    references: [],
    lessons,
    fromAdmin: true
  };
}

// ==========================================
// MAIN TRAININGS COMPONENT
// ==========================================

export default function Trainings() {
  const [courseId, setCourseId] = useState(null);
  const [adminCourses, setAdminCourses] = useState([]);
  const [verifiedAnswers, setVerifiedAnswers] = useState({});
  const [lessonIndex, setLessonIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [completed, setCompleted] = useState({});
  const [showFeedback, setShowFeedback] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [activeLevel, setActiveLevel] = useState("beginner");
  const [passedLevels, setPassedLevels] = useState({});
  const [examOpen, setExamOpen] = useState(false);
  const [examQuestions, setExamQuestions] = useState([]);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [savingLesson, setSavingLesson] = useState(false);
  const [learningError, setLearningError] = useState("");

  // ========================================
  // LOAD PROGRESS AND ADMIN MODULES
  // ========================================

  useEffect(() => {
    let live = true;

    Promise.all([
      loadLearning(),
      loadTrainingModules()
    ])
      .then(([data, modules]) => {
        if (!live) return;

        setCompleted(data.completed || {});
        setPassedLevels(data.passedLevels || {});

        setAdminCourses(
          (Array.isArray(modules) ? modules : [])
            .map(adaptAdminCourse)
        );
      })
      .catch(error => {
        if (live) setLearningError(error.message);
      })
      .finally(() => {
        if (live) setLoadingProgress(false);
      });

    return () => {
      live = false;
    };
  }, []);

  // ========================================
  // MERGE ORIGINAL AND ADMIN COURSES
  // ========================================

  const courses = [
    ...ORIGINAL_COURSES.map(original => {
      const backend = adminCourses.find(
        c => c.id === original.id
      );

      if (!backend) return original;

      const existingPositions = new Set(
        original.lessons.map((lesson, index) =>
          lesson.position ?? index
        )
      );

      const newLessons = backend.lessons.filter(
        lesson => !existingPositions.has(lesson.position)
      );

      return {
        ...original,
        lessons: [
          ...original.lessons,
          ...newLessons
        ]
      };
    }),

    ...adminCourses.filter(
      c => !ORIGINAL_COURSES.some(
        original => original.id === c.id
      )
    )
  ];

  const levelOrder = LEVELS.findIndex(
    item => item.id === activeLevel
  );

  const levelCourses = courses.filter(
    c => c.level === activeLevel
  );

  const levelLessons = levelCourses.flatMap(c =>
    c.lessons.map((lesson, index) => ({
      ...lesson,
      quizKey: `${c.id}:${lesson.position ?? index}`,
      moduleTitle: c.title
    }))
  );

  const completedInLevel = levelLessons.filter(
    lesson => completed[lesson.quizKey]
  ).length;

  const readyForExam =
    completedInLevel === levelLessons.length &&
    levelLessons.length > 0;

  // ========================================
  // LEVEL NAVIGATION
  // ========================================

  function chooseLevel(id) {
    const index = LEVELS.findIndex(
      item => item.id === id
    );

    if (
      index > 0 &&
      !passedLevels[LEVELS[index - 1].id]
    ) {
      return;
    }

    setActiveLevel(id);
    setCategoryFilter("all");
    setSearch("");
    setExamOpen(false);
  }

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredCourses = courses.filter(c =>
    c.level === activeLevel &&
    (
      categoryFilter === "all" ||
      c.id === categoryFilter
    ) &&
    [
      c.title,
      c.category,
      c.subtitle,
      ...c.lessons.map(lesson => lesson.title)
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  // ========================================
  // CURRENT LESSON
  // ========================================

  const course = courses.find(
    c => c.id === courseId
  );

  const lesson = course?.lessons[lessonIndex];

  const key = course
    ? `${course.id}:${lesson?.position ?? lessonIndex}`
    : null;

  const selected = key
    ? answers[key]
    : undefined;

  const correct = lesson && (
    lesson.fromAdmin
      ? verifiedAnswers[key] === true
      : selected === lesson.answer
  );

  // ========================================
  // OPEN COURSE
  // ========================================

  function openCourse(id) {
    const target = courses.find(
      c => c.id === id
    );

    if (!target || target.lessons.length === 0) {
      return;
    }

    const targetIndex = LEVELS.findIndex(
      item => item.id === target.level
    );

    if (
      targetIndex > 0 &&
      !passedLevels[LEVELS[targetIndex - 1].id]
    ) {
      return;
    }

    const index = target.lessons.findIndex(
      (lesson, i) =>
        !completed[`${id}:${lesson.position ?? i}`]
    );

    setCourseId(id);
    setLessonIndex(index < 0 ? 0 : index);
    setShowFeedback(false);
  }

  function goLesson(index) {
    const position =
      course.lessons[index].position ?? index;

    setLessonIndex(index);

    setShowFeedback(
      Boolean(completed[`${course.id}:${position}`])
    );
  }

  // ========================================
  // SELECT ANSWER
  // ========================================

  function choose(index) {
    if (completed[key]) return;

    setAnswers(prev => ({
      ...prev,
      [key]: index
    }));

    setVerifiedAnswers(prev => {
      const updated = { ...prev };
      delete updated[key];
      return updated;
    });

    setShowFeedback(false);
  }

  // ========================================
  // CHECK ANSWER
  // ========================================

  async function check() {
    if (
      savingLesson ||
      selected === undefined
    ) {
      return;
    }

    setShowFeedback(true);

    // Original lessons keep their existing
    // client-side answer checking.
    if (!lesson.fromAdmin && !correct) {
      return;
    }

    setSavingLesson(true);
    setLearningError("");

    try {
      const result = await saveLesson(
        course.id,
        lesson.position ?? lessonIndex,
        selected
      );

      if (lesson.fromAdmin) {
        if (typeof result.correct !== "boolean") {
          throw new Error(
            "Server did not return the answer result."
          );
        }

        setVerifiedAnswers(prev => ({
          ...prev,
          [key]: result.correct
        }));

        if (!result.correct) return;
      }

      setCompleted(prev => ({
        ...prev,
        [key]: true
      }));
    } catch (error) {
      setLearningError(error.message);
      setShowFeedback(false);
    } finally {
      setSavingLesson(false);
    }
  }

  // ========================================
  // EXAMS
  // ========================================

  async function openExam() {
    setLearningError("");

    try {
      const payload = await loadExam(activeLevel);

      setExamQuestions(payload.questions);
      setExamOpen(true);
    } catch (error) {
      setLearningError(error.message);
    }
  }

  async function submitCurrentExam(examAnswers) {
    const result = await submitExam(
      activeLevel,
      examAnswers
    );

    if (result.passed) {
      setPassedLevels(old => ({
        ...old,
        [activeLevel]: true
      }));
    }

    return result;
  }

  function next() {
    if (lessonIndex < course.lessons.length - 1) {
      goLesson(lessonIndex + 1);
    } else {
      setCourseId(null);
      setShowFeedback(false);
    }
  }

  // ========================================
  // LOADING
  // ========================================

  if (loadingProgress) {
    return (
      <div className="trainings-page" role="status">
        Loading your saved progress...
      </div>
    );
  }

  // ========================================
  // LEVEL EXAM
  // ========================================

  if (examOpen) {
    return (
      <LevelExam
        key={activeLevel}
        level={LEVELS[levelOrder]}
        questions={examQuestions}
        onBack={() => setExamOpen(false)}
        onSubmitExam={submitCurrentExam}
        nextLevel={LEVELS[levelOrder + 1] || null}
        onNextLevel={() =>
          chooseLevel(LEVELS[levelOrder + 1].id)
        }
      />
    );
  }

  // ========================================
  // LESSON READER
  // ========================================

  if (course && lesson) {
    const Icon =
      icons[course.id] || SecurityOutlined;

    const courseDone = course.lessons.filter(
      (item, index) =>
        completed[
        `${course.id}:${item.position ?? index}`
        ]
    ).length;

    const courseProgress =
      course.lessons.length > 0
        ? (courseDone / course.lessons.length) * 100
        : 0;

    return (
      <div className="trainings-page training-reader">
        {learningError && (
          <p
            role="alert"
            style={{ color: "#b91c1c" }}
          >
            {learningError}
          </p>
        )}

        <button
          className="training-text-back"
          onClick={() => setCourseId(null)}
          type="button"
        >
          <ArrowBackRounded fontSize="small" />
          All modules
        </button>

        <div className="lesson-layout">
          <aside className="lesson-index">
            <span className="training-kicker">
              LEARNING PATH
            </span>

            <div className={`training-icon ${course.tint}`}>
              <Icon />
            </div>

            <h3>{course.title}</h3>
            <p>{course.subtitle}</p>

            <div
              className="training-bar"
              aria-label="Module completion"
            >
              <span
                style={{
                  width: `${courseProgress}%`
                }}
              />
            </div>

            <small>
              {courseDone} / {course.lessons.length} lessons verified
            </small>

            <div className="lesson-index-list">
              {course.lessons.map((item, index) => {
                const position =
                  item.position ?? index;

                return (
                  <button
                    type="button"
                    key={`${position}-${item.title}`}
                    onClick={() => goLesson(index)}
                    className={`lesson-step ${index === lessonIndex
                        ? "current"
                        : ""
                      }`}
                  >
                    <span>
                      {completed[
                        `${course.id}:${position}`
                      ] ? (
                        <CheckCircleRounded fontSize="small" />
                      ) : (
                        String(index + 1).padStart(2, "0")
                      )}
                    </span>

                    <span>{item.title}</span>
                  </button>
                );
              })}
            </div>
          </aside>

          <article className="lesson-article">
            <div className="lesson-meta">
              <span>{lesson.level}</span>
              <span>
                LESSON {lessonIndex + 1} OF {course.lessons.length}
              </span>
              <span>{lesson.duration}</span>
            </div>

            <h1>{lesson.title}</h1>

            <div className="lesson-objective">
              <strong>Learning objective</strong>
              <p>{lesson.objective}</p>
            </div>

            {lesson.sections.map((section, index) => (
              <section
                className="lesson-section"
                key={`${section.heading}-${index}`}
              >
                <h2>{section.heading}</h2>

                {section.heading === "Defensive Strategy" &&
                  section.body.includes("Step 1 —") ? (
                  <ol className="lesson-action-steps">
                    {section.body
                      .split(/(?=Step [1-4] — )/)
                      .filter(Boolean)
                      .map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                  </ol>
                ) : (
                  <p>{section.body}</p>
                )}
              </section>
            ))}

            <section className="lesson-section">
              <h2>Signals to recognize</h2>

              <ul className="lesson-signals">
                {lesson.signals.map((signal, index) => (
                  <li key={index}>
                    <CheckCircleRounded fontSize="small" />
                    {signal}
                  </li>
                ))}
              </ul>
            </section>

            {course.id === "phishing" &&
              lessonIndex === 0 && (
                <EmailInvestigationLab />
              )}

            <section className="scenario-panel">
              <div className="scenario-tag">
                <FactCheckOutlined fontSize="small" />
                APPLIED CASE STUDY
              </div>

              <h2>{lesson.caseTitle}</h2>
              <p>{lesson.case}</p>

              <div className="knowledge-check">
                <span>DECISION POINT</span>

                <h3>{lesson.question}</h3>

                <div className="answer-list">
                  {lesson.options.map((option, index) => (
                    <button
                      type="button"
                      key={`${index}-${option}`}
                      disabled={Boolean(completed[key])}
                      aria-pressed={selected === index}
                      className={`answer-option ${selected === index
                          ? "picked"
                          : ""
                        } ${showFeedback &&
                          selected === index
                          ? correct
                            ? "correct"
                            : "incorrect"
                          : ""
                        }`}
                      onClick={() => choose(index)}
                    >
                      <span className="answer-letter">
                        {String.fromCharCode(65 + index)}
                      </span>

                      {option}
                    </button>
                  ))}
                </div>

                {showFeedback &&
                  (
                    !lesson.fromAdmin ||
                    verifiedAnswers[key] !== undefined
                  ) && (
                    <div
                      className={`answer-feedback ${correct ? "good" : "retry"
                        }`}
                      role="status"
                    >
                      <strong>
                        {correct
                          ? "Correct — lesson verified"
                          : "Not quite. Review the explanation and try again."}
                      </strong>

                      <p>{lesson.explanation}</p>
                    </div>
                  )}
              </div>
            </section>

            <div className="lesson-footer">
              <button
                className="training-secondary"
                type="button"
                onClick={() =>
                  lessonIndex
                    ? goLesson(lessonIndex - 1)
                    : setCourseId(null)
                }
              >
                {lessonIndex
                  ? "Previous lesson"
                  : "All modules"}
              </button>

              {completed[key] ? (
                <button
                  className="training-primary"
                  type="button"
                  onClick={next}
                >
                  {lessonIndex === course.lessons.length - 1
                    ? "Finish module"
                    : "Next lesson"}

                  <ArrowForwardRounded fontSize="small" />
                </button>
              ) : (
                <button
                  className="training-primary"
                  type="button"
                  disabled={
                    selected === undefined ||
                    savingLesson
                  }
                  onClick={check}
                >
                  Check my decision
                  <ArrowForwardRounded fontSize="small" />
                </button>
              )}
            </div>

            <p className="lesson-reference">
              Further reading:
              {(course.references || []).map(
                (reference, index) => (
                  <span key={reference.url}>
                    {index > 0 ? " · " : " "}

                    <a
                      href={reference.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {reference.label}
                    </a>
                  </span>
                )
              )}
            </p>
          </article>
        </div>
      </div>
    );
  }

  // ========================================
  // MODULE LIST
  // ========================================

  return (
    <div className="trainings-page">
      {learningError && (
        <p
          role="alert"
          style={{ color: "#b91c1c" }}
        >
          {learningError}
        </p>
      )}

      <div className="academy-level-toolbar">
        <div>
          <span>
            LEVEL {LEVELS[levelOrder].number} ·{" "}
            {LEVELS[levelOrder].name.toUpperCase()}
          </span>

          <h2>
            {completedInLevel} / {levelLessons.length} lessons completed
          </h2>

          <p>
            {passedLevels[activeLevel]
              ? "Exam passed — level completed"
              : readyForExam
                ? "All lessons completed — the final exam is ready"
                : `Complete all ${levelLessons.length} lessons to unlock the final exam`}
          </p>
        </div>

        <div className="academy-toolbar-actions">
          <label className="academy-level-picker-label">
            <span className="academy-picker-caption">
              Learning level
            </span>

            <select
              className="academy-level-picker"
              value={activeLevel}
              onChange={event =>
                chooseLevel(event.target.value)
              }
              aria-label="Select training level"
            >
              {LEVELS.map((item, index) => {
                const locked =
                  index > 0 &&
                  !passedLevels[LEVELS[index - 1].id];

                return (
                  <option
                    key={item.id}
                    value={item.id}
                    disabled={locked}
                  >
                    Level {item.number} · {item.name}
                    {locked ? " — Locked" : ""}
                  </option>
                );
              })}
            </select>
          </label>

          <button
            type="button"
            className="training-primary"
            disabled={!readyForExam}
            onClick={openExam}
          >
            {passedLevels[activeLevel]
              ? "Review / retake exam"
              : readyForExam
                ? "Take level exam"
                : "Exam locked until lessons are complete"}
          </button>
        </div>
      </div>

      <div className="academy-controls">
        <label className="academy-search-label">
          Find a module or lesson

          <input
            className="academy-search"
            type="search"
            value={search}
            onChange={event =>
              setSearch(event.target.value)
            }
            placeholder="Search cybersecurity topics…"
          />
        </label>

        <label className="academy-search-label">
          Module

          <select
            className="academy-filter"
            value={categoryFilter}
            onChange={event =>
              setCategoryFilter(event.target.value)
            }
          >
            <option value="all">
              All modules
            </option>

            {levelCourses.map(c => (
              <option
                key={c.id}
                value={c.id}
              >
                {c.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="trainings-grid">
        {filteredCourses.map(c => {
          const Icon =
            icons[c.id] || SecurityOutlined;

          const count = c.lessons.filter(
            (lesson, index) =>
              completed[
              `${c.id}:${lesson.position ?? index}`
              ]
          ).length;

          // CORRECTION: avoid division by zero.
          const percentage =
            c.lessons.length > 0
              ? Math.round(
                (count / c.lessons.length) * 100
              )
              : 0;

          const isEmpty =
            c.lessons.length === 0;

          return (
            <article
              className="training-card"
              key={c.id}
            >
              <div className="training-card-top">
                <span className={`training-icon ${c.tint}`}>
                  <Icon />
                </span>

                <span className="training-duration">
                  {c.duration}
                </span>
              </div>

              <span className="training-kicker">
                {c.category}
              </span>

              <h2>{c.title}</h2>

              <p>{c.subtitle}</p>

              <div className="training-outcomes">
                <strong>YOU WILL LEARN</strong>

                <ul>
                  {c.outcomes.map((outcome, index) => (
                    <li key={index}>
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="training-card-bottom">
                <div className="training-progress-caption">
                  <span>
                    {count} / {c.lessons.length} lessons verified
                  </span>

                  <span>
                    {percentage}%
                  </span>
                </div>

                <div className="training-bar">
                  <span
                    style={{
                      width: `${percentage}%`
                    }}
                  />
                </div>

                <button
                  type="button"
                  className="training-primary"
                  disabled={isEmpty}
                  onClick={() => openCourse(c.id)}
                >
                  {isEmpty
                    ? "No lessons available"
                    : count === c.lessons.length
                      ? "Review module"
                      : count > 0
                        ? "Continue learning"
                        : "Start learning"}

                  {!isEmpty && (
                    <ArrowForwardRounded fontSize="small" />
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {filteredCourses.length === 0 && (
        <p
          role="status"
          className="academy-no-results"
        >
          No matching modules. Try another search term.
        </p>
      )}

      <p className="trainings-note">
        <ShieldOutlined fontSize="inherit" />
        Practice mode · Level exams use an independent question bank.
        Your learning progress is saved securely.
      </p>
    </div>
  );
}
