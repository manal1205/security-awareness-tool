import { useEffect, useState } from "react";
import {
  PersonOutlineRounded, EmailOutlined, WorkOutlineRounded,
  CakeOutlined, PhoneOutlined, ShieldOutlined, EditOutlined,
  CloseRounded, SaveRounded, WorkspacePremiumOutlined,
  LockOutlined, DownloadRounded, ShareRounded, ContentCopyRounded,
  CheckCircleOutlineRounded, ArrowForwardRounded,
} from "@mui/icons-material";
import { loadLearning, apiRequest } from "./learningApi.js";
import "./MyProfile.css";

const API = "http://127.0.0.1:8000";
const POSITIONS = [
  ["employee", "Employee"], ["manager", "Manager"],
  ["team_leader", "Team Leader"], ["it_security", "IT / Security"],
  ["student", "Student"], ["other", "Other"],
];
const LEVELS = [
  { id: "beginner", title: "Foundation Certificate", label: "Beginner" },
  { id: "intermediate", title: "Practitioner Certificate", label: "Intermediate" },
  { id: "advanced", title: "Specialist Certificate", label: "Advanced" },
];
const readable = (v) => v == null || String(v).trim() === "" ? "Not provided" : String(v);
function formatDate(value) {
  if (!value) return "Not provided";
  const d = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(d.getTime()) ? String(value) :
    new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "long", year: "numeric" }).format(d);
}
const formFrom = (u) => ({
  full_name: u?.full_name || "",
  professional_position: u?.professional_position || "employee",
  date_of_birth: u?.date_of_birth || "",
  phone_number: u?.phone_number || "",
});

export default function MyProfile({ user, onGoToResults }) {
  const [account, setAccount] = useState(user || {});
  const [form, setForm] = useState(() => formFrom(user));
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [passedLevels, setPassedLevels] = useState({});
  const [certificates, setCertificates] = useState([]);
  const [certBusy, setCertBusy] = useState("");
  const [certMessage, setCertMessage] = useState("");
  const [certLoading, setCertLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const token = localStorage.getItem("access_token");
    if (!token) return;
    fetch(`${API}/users/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (r) => { if (!r.ok) throw new Error("Could not load your profile"); return r.json(); })
      .then((u) => { if (mounted) { setAccount(u); setForm(formFrom(u)); } })
      .catch((e) => { if (mounted) setProfileMessage(e.message); });
    return () => { mounted = false; };
  }, [user?.id]);

  useEffect(() => {
    let mounted = true;
    Promise.allSettled([loadLearning(), apiRequest("/certificates/me")])
      .then(([learning, issued]) => {
        if (!mounted) return;
        if (learning.status === "fulfilled") setPassedLevels(learning.value?.passedLevels || {});
        else setCertMessage("Could not load exam eligibility.");
        if (issued.status === "fulfilled") setCertificates(Array.isArray(issued.value) ? issued.value : []);
        else setCertMessage("Could not load certificates. Check the server connection.");
      })
      .finally(() => { if (mounted) setCertLoading(false); });
    return () => { mounted = false; };
  }, []);

  function closeEdit() {
    setForm(formFrom(account)); setEditing(false); setProfileMessage("");
  }
  async function saveProfile(event) {
    event.preventDefault(); setProfileMessage(""); setProfileSuccess(false);
    const full_name = form.full_name.trim().replace(/\s+/g, " ");
    if (full_name.length < 2 || full_name.length > 100) {
      setProfileMessage("Full name must be between 2 and 100 characters."); return;
    }
    const token = localStorage.getItem("access_token");
    if (!token) { setProfileMessage("Sign in again to save changes."); return; }
    setSaving(true);
    try {
      const r = await fetch(`${API}/users/me`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          full_name,
          professional_position: form.professional_position,
          date_of_birth: form.date_of_birth || null,
          phone_number: form.phone_number.trim() || null,
        }),
      });
      const result = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(Array.isArray(result.detail)
        ? result.detail.map((e) => e.msg).join(" · ")
        : result.detail || "Could not update profile.");
      setAccount(result); setForm(formFrom(result)); setEditing(false);
      setProfileSuccess(true); setProfileMessage("Information saved successfully.");
    } catch (e) { setProfileMessage(e.message || "Cannot connect to the backend."); }
    finally { setSaving(false); }
  }

  async function issueCertificate(level) {
    setCertBusy(level); setCertMessage("");
    try {
      const cert = await apiRequest(`/certificates/issue/${level}`, { method: "POST" });
      setCertificates((items) => [...items.filter((c) => c.level !== level), cert]);
      setCertMessage("Certificate issued successfully. You can now download or share it.");
    } catch (e) { setCertMessage(e.message || "Could not issue certificate."); }
    finally { setCertBusy(""); }
  }

  async function downloadCertificate(cert) {
    setCertBusy(cert.level); setCertMessage("");
    try {
      const token = localStorage.getItem("access_token");
      if (!token) throw new Error("Sign in again to download your certificate.");
      const r = await fetch(`${API}/certificates/${encodeURIComponent(cert.code)}/pdf`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!r.ok) {
        const detail = await r.json().catch(() => ({}));
        throw new Error(detail.detail || "PDF download failed.");
      }
      const blobUrl = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = blobUrl; a.download = `${cert.code}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (e) { setCertMessage(e.message || "Download failed."); }
    finally { setCertBusy(""); }
  }

  async function shareCertificate(cert) {
    if (!cert?.verifyUrl) return;
    const data = { title: cert.title || "Security Awareness Certificate", url: cert.verifyUrl };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(cert.verifyUrl);
        setCertMessage("Verification link copied to clipboard.");
      }
    } catch (e) {
      if (e?.name !== "AbortError") setCertMessage("Could not share the link. Use Copy Link instead.");
    }
  }
  async function copyCertificate(cert) {
    try {
      await navigator.clipboard.writeText(cert.verifyUrl);
      setCertMessage("Verification link copied to clipboard.");
    } catch { setCertMessage("Unable to copy the link."); }
  }

  const details = [
    ["Full Name", readable(account.full_name), PersonOutlineRounded],
    ["Email Address", readable(account.email), EmailOutlined],
    ["Professional Position", POSITIONS.find(([v]) => v === account.professional_position)?.[1] || readable(account.professional_position), WorkOutlineRounded],
    ["Date of Birth", formatDate(account.date_of_birth), CakeOutlined],
    ["Phone Number", readable(account.phone_number), PhoneOutlined],
    ["Account Role", readable(account.role || "user"), ShieldOutlined],
  ];

  return (
    <main className="mp-page">
      <section className="mp-card mp-personal">
        <header className="mp-card-title-row">
          <div className="mp-title-left">
            <span className="mp-card-icon"><PersonOutlineRounded fontSize="small" /></span>
            <div><h2>Personal Information</h2><p>Manage your account details</p></div>
          </div>
          <button type="button" className="mp-action-btn" disabled={saving}
            onClick={() => editing ? closeEdit() : (setEditing(true), setProfileMessage(""))}>
            {editing ? <CloseRounded fontSize="small" /> : <EditOutlined fontSize="small" />}
            {editing ? "Close" : "Edit Information"}
          </button>
        </header>
        {profileMessage && <p className={`mp-message ${profileSuccess ? "success" : ""}`} role="status">{profileMessage}</p>}
        {editing ? (
          <form className="mp-edit-form" onSubmit={saveProfile}>
            <div className="mp-edit-grid">
              <label className="mp-edit-field">Full Name
                <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required minLength={2} maxLength={100} />
              </label>
              <label className="mp-edit-field">Professional Position
                <select value={form.professional_position} onChange={(e) => setForm({ ...form, professional_position: e.target.value })}>
                  {POSITIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <label className="mp-edit-field">Date of Birth <small>Optional</small>
                <input type="date" value={form.date_of_birth} max={new Date().toLocaleDateString("en-CA")}
                  onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })} />
              </label>
              <label className="mp-edit-field">Phone Number <small>Optional</small>
                <input type="tel" maxLength={25} value={form.phone_number}
                  onChange={(e) => setForm({ ...form, phone_number: e.target.value })} />
              </label>
            </div>
            <p className="mp-edit-note">Email and account permissions are not editable here.</p>
            <div className="mp-edit-actions">
              <button type="button" className="mp-btn-secondary" disabled={saving} onClick={closeEdit}>Cancel</button>
              <button type="submit" className="mp-btn-primary" disabled={saving}><SaveRounded fontSize="small" />{saving ? "Saving..." : "Save Changes"}</button>
            </div>
          </form>
        ) : (
          <div className="mp-info-grid">
            {details.map(([label, value, Icon]) => (
              <div className="mp-info-item" key={label}>
                <span className="mp-info-label"><Icon fontSize="small" />{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mp-card mp-certificates" aria-label="My Certificates">
        <header className="mp-card-title-row">
          <div className="mp-title-left">
            <span className="mp-card-icon"><WorkspacePremiumOutlined fontSize="small" /></span>
            <div><h2>My Certificates</h2><p>Earn, download and share your verified achievements</p></div>
          </div>
          <span className="mp-certs-count">{certificates.length} issued</span>
        </header>
        {certMessage && <p className="mp-message" role="status">{certMessage}</p>}
        <div className="mp-cert-list">
          {LEVELS.map((level) => {
            const cert = certificates.find((c) => c.level === level.id);
            const eligible = Boolean(passedLevels[level.id]);
            const busy = Boolean(certBusy);
            return (
              <article className={`mp-cert-row ${cert ? "issued" : ""}`} key={level.id}>
                <span className={`mp-cert-symbol ${cert ? "issued" : ""}`}>
                  {cert ? <WorkspacePremiumOutlined fontSize="small" /> : <LockOutlined fontSize="small" />}
                </span>
                <div className="mp-cert-info">
                  <strong>{level.title}</strong>
                  <small>{cert ? `Issued · ${cert.code}` : eligible ? "Exam passed · Ready to issue" : `Pass ${level.label} exam to unlock`}</small>
                </div>
                <div className="mp-cert-actions">
                  {cert ? (
                    <>
                      <button type="button" className="mp-cert-btn primary" disabled={busy} onClick={() => downloadCertificate(cert)}><DownloadRounded fontSize="small" /> Download PDF</button>
                      <button type="button" className="mp-cert-btn" onClick={() => shareCertificate(cert)}><ShareRounded fontSize="small" /> Share</button>
                      <button type="button" className="mp-cert-btn icon-only" aria-label={`Copy ${level.title} verification link`} title="Copy verification link" onClick={() => copyCertificate(cert)}><ContentCopyRounded fontSize="small" /></button>
                    </>
                  ) : eligible ? (
                    <button type="button" className="mp-cert-btn primary" disabled={busy || certLoading} onClick={() => issueCertificate(level.id)}>
                      <CheckCircleOutlineRounded fontSize="small" /> {certBusy === level.id ? "Issuing..." : "Issue Certificate"}
                    </button>
                  ) : (
                    <span className="mp-cert-locked">{certLoading ? "Loading..." : "Locked"}</span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        {typeof onGoToResults === "function" && (
          <button type="button" className="mp-results-link" onClick={onGoToResults}>
            View all results <ArrowForwardRounded fontSize="small" />
          </button>
        )}
      </section>
    </main>
  );
}
