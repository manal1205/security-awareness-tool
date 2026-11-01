
import { useEffect, useState } from "react";

import {
  WorkspacePremiumOutlined,
  LockOutlined,
  DownloadRounded,
  VerifiedOutlined
} from "@mui/icons-material";

import "./CertificatesPanel.css";

const API_URL = "http://127.0.0.1:8000";

const LEVELS = [
  {
    id: "beginner",
    title: "Foundation",
    number: "01"
  },
  {
    id: "intermediate",
    title: "Practitioner",
    number: "02"
  },
  {
    id: "advanced",
    title: "Specialist",
    number: "03"
  }
];

async function certificateRequest(path, options = {}) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    throw new Error("Please sign in again.");
  }

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    const body = await response
      .json()
      .catch(() => ({}));

    throw new Error(
      body.detail ||
      `Request failed (${response.status})`
    );
  }

  return response.json();
}

export default function CertificatesPanel({
  passedLevels = {}
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function loadCertificates() {
      try {
        const data = await certificateRequest(
          "/certificates/me"
        );

        if (mounted) {
          setItems(data);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCertificates();

    return () => {
      mounted = false;
    };
  }, []);

  async function issue(level) {
    setBusy(level);
    setError("");

    try {
      const certificate = await certificateRequest(
        `/certificates/issue/${level}`,
        { method: "POST" }
      );

      setItems((previous) => [
        ...previous.filter(
          (item) => item.level !== level
        ),
        certificate
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  async function download(certificate) {
    setBusy(certificate.level);
    setError("");

    try {
      const token = localStorage.getItem(
        "access_token"
      );

      const response = await fetch(
        `${API_URL}/certificates/${encodeURIComponent(
          certificate.code
        )}/pdf`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        const data = await response
          .json()
          .catch(() => ({}));

        throw new Error(
          data.detail ||
          `Download failed (${response.status})`
        );
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;
      link.download = `${certificate.code}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="cp-section">
      <div className="cp-heading">
        <span>ACHIEVEMENTS</span>
        <h2>Certificates</h2>
        <p>
          Platform-issued certificates with
          secure verification.
        </p>
      </div>

      {error && (
        <p className="cp-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="cp-loading">
          Loading certificates...
        </p>
      ) : (
        <div className="cp-grid">
          {LEVELS.map((level) => {
            const certificate = items.find(
              (item) => item.level === level.id
            );

            const eligible = Boolean(
              passedLevels[level.id]
            );

            return (
              <article
                className="cp-card"
                key={level.id}
              >
                <div className="cp-card-top">
                  <div className="cp-icon">
                    {eligible || certificate ? (
                      <WorkspacePremiumOutlined />
                    ) : (
                      <LockOutlined />
                    )}
                  </div>

                  <span
                    className={`cp-badge ${
                      certificate ? "issued" : ""
                    }`}
                  >
                    {certificate
                      ? "Issued"
                      : eligible
                      ? "Eligible"
                      : "Locked"}
                  </span>
                </div>

                <small>
                  LEVEL {level.number} · CERTIFICATE
                </small>

                <h3>
                  Cybersecurity Awareness{" "}
                  {level.title}
                </h3>

                <p>
                  {certificate
                    ? `Certificate ID: ${certificate.code}`
                    : eligible
                    ? "You passed this level. Your certificate is ready to issue."
                    : "Complete and pass this level to unlock."}
                </p>

                {certificate ? (
                  <div className="cp-actions">
                    <button
                      type="button"
                      disabled={Boolean(busy)}
                      onClick={() =>
                        download(certificate)
                      }
                    >
                      <DownloadRounded fontSize="small" />
                      {busy === level.id
                        ? "Downloading..."
                        : "Download PDF"}
                    </button>

                    <a
                      href={certificate.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <VerifiedOutlined fontSize="small" />
                      Verify
                    </a>
                  </div>
                ) : eligible ? (
                  <button
                    type="button"
                    className="cp-issue"
                    disabled={Boolean(busy)}
                    onClick={() => issue(level.id)}
                  >
                    {busy === level.id
                      ? "Issuing..."
                      : "Issue Certificate"}
                  </button>
                ) : (
                  <div className="cp-locked">
                    Assessment required
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
