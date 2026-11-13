
/*
  SECURITY AWARENESS TOOL
  Learning API - JWT Authentication

  Compatible with FastAPI:
  GET  /users/me
  GET  /learning/me
  POST /learning/complete
  GET  /exams/{level}
  POST /exams/submit
*/

const API_URL = "http://127.0.0.1:8000";

// Common names used to save an authentication token.
const TOKEN_KEYS = [
  "access_token",
  "token",
  "auth_token",
  "authToken",
  "jwt",
  "jwt_token",
  "security_awareness_token",
  "securityToken",
];

// Token validated successfully during this page session.
let verifiedToken = null;

// Get possible tokens without showing them in the console.
function getTokenCandidates() {
  const candidates = [];

  function addToken(value) {
    if (typeof value !== "string") return;

    const token = value.trim();

    // JWT normally contains three dot-separated parts.
    if (token.split(".").length !== 3) return;

    if (!candidates.includes(token)) {
      candidates.push(token);
    }
  }

  for (const storage of [localStorage, sessionStorage]) {
    // First, check known storage keys.
    for (const key of TOKEN_KEYS) {
      addToken(storage.getItem(key));
    }

    // Then check other JWT values stored under custom keys.
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (!key) continue;

      const value = storage.getItem(key);

      addToken(value);

      // Some applications store authentication as JSON.
      if (
        value &&
        value.startsWith("{") &&
        /auth|token|session/i.test(key)
      ) {
        try {
          const parsed = JSON.parse(value);

          addToken(parsed.access_token);
          addToken(parsed.token);
          addToken(parsed.authToken);
          addToken(parsed.jwt);
        } catch {
          // Ignore non-JSON values.
        }
      }
    }
  }

  return candidates;
}

// Verify the token with the same endpoint used by App.jsx.
async function getValidToken() {
  if (verifiedToken) {
    return verifiedToken;
  }

  const candidates = getTokenCandidates();

  if (candidates.length === 0) {
    throw new Error(
      "No login token found. Please sign out and log in again."
    );
  }

  for (const token of candidates) {
    try {
      const response = await fetch(
        `${API_URL}/users/me`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        verifiedToken = token;
        return token;
      }
    } catch {
      throw new Error(
        "Cannot connect to FastAPI. Make sure the backend is running."
      );
    }
  }

  throw new Error(
    "No valid login session found. Please sign out and log in again."
  );
}

// Send authenticated requests to FastAPI.
export async function apiRequest(path, options = {}) {
  const token = await getValidToken();

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Cannot connect to the server. Check FastAPI on port 8000."
    );
  }

  let data = {};

  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (response.status === 401) {
    verifiedToken = null;

    throw new Error(
      "Your login session has expired. Please sign out and log in again."
    );
  }

  if (!response.ok) {
    const message =
      typeof data.detail === "string"
        ? data.detail
        : `Server error (${response.status})`;

    throw new Error(message);
  }

  return data;
}

// ====================================
// LOAD SAVED STUDENT PROGRESS
// ====================================

export function loadLearning() {
  return apiRequest("/learning/me");
}

// ====================================
// SAVE A COMPLETED LESSON
// ====================================

export function saveLesson(
  course_id,
  lesson_index,
  answer
) {
  return apiRequest("/learning/complete", {
    method: "POST",
    body: JSON.stringify({
      course_id,
      lesson_index,
      answer,
    }),
  });
}

// ====================================
// LOAD FINAL EXAM
// ====================================

export function loadExam(level) {
  return apiRequest(
    `/exams/${encodeURIComponent(level)}`
  );
}

// ====================================
// SUBMIT EXAM FOR BACKEND GRADING
// ====================================

export function submitExam(level, answers) {
  return apiRequest("/exams/submit", {
    method: "POST",
    body: JSON.stringify({
      level,
      answers,
    }),
  });
}

// ====================================
// LOAD ACTIVE TRAINING MODULES
// FROM FASTAPI / SQLITE
// ====================================

export function loadTrainingModules() {
  return apiRequest("/training/modules");
}
