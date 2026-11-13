
import { useEffect, useState } from "react";
import {
    Award,
    Search,
    Eye,
    Download,
    ShieldCheck,
} from "lucide-react";

const API_BASE = "http://127.0.0.1:8000";

// Même méthode d'authentification que Exams Management
function getAdminToken() {
    for (const storage of [localStorage, sessionStorage]) {
        for (const key of [
            "access_token",
            "token",
            "adminToken",
            "authToken",
        ]) {
            const value = storage.getItem(key);
            if (value) return value;
        }
    }
    return "";
}

function formatLevel(level) {
    if (!level) return "";
    return level.charAt(0).toUpperCase() + level.slice(1);
}

export default function CertificatesManagement() {
    const [certificatesData, setCertificatesData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [levelFilter, setLevelFilter] = useState("All");

    // ==========================================
    // LOAD REAL CERTIFICATES FROM BACKEND
    // ==========================================

    useEffect(() => {
        let mounted = true;

        async function loadCertificates() {
            setLoading(true);
            setError("");

            try {
                const token = getAdminToken();

                if (!token) {
                    throw new Error(
                        "Admin token not found. Please log in again."
                    );
                }

                const response = await fetch(
                    `${API_BASE}/admin/certificates`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.ok) {
                    let detail = "";

                    try {
                        const body = await response.json();
                        detail = body.detail || "";
                    } catch {
                        // No JSON error response
                    }

                    throw new Error(
                        response.status === 401
                            ? "Session expired. Please log in again."
                            : response.status === 403
                                ? "Administrator access required."
                                : detail ||
                                `Failed to load certificates (${response.status}).`
                    );
                }

                const data = await response.json();

                if (!Array.isArray(data)) {
                    throw new Error(
                        "Invalid certificates response."
                    );
                }

                const formattedCertificates = data.map(
                    (cert) => ({
                        id: cert.code,
                        name: cert.name,
                        email: cert.email,
                        level: formatLevel(cert.level),
                        issueDate: cert.issuedAt
                            ? cert.issuedAt.slice(0, 10)
                            : "",
                    })
                );

                if (mounted) {
                    setCertificatesData(formattedCertificates);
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

    // ==========================================
    // SEARCH AND FILTER
    // ==========================================

    const filteredCertificates = certificatesData.filter(
        (cert) => {
            const query = search.trim().toLowerCase();

            const matchesSearch =
                cert.name.toLowerCase().includes(query) ||
                cert.email.toLowerCase().includes(query) ||
                cert.id.toLowerCase().includes(query);

            const matchesLevel =
                levelFilter === "All" ||
                cert.level === levelFilter;

            return matchesSearch && matchesLevel;
        }
    );

    // ==========================================
    // REAL STATISTICS
    // ==========================================

    const countLevel = (level) =>
        certificatesData.filter(
            (cert) => cert.level === level
        ).length;

    const stats = [
        {
            title: "Total Certificates",
            value: certificatesData.length,
            icon: Award,
            color: "text-blue-600",
        },
        {
            title: "Beginner Certificates",
            value: countLevel("Beginner"),
            icon: ShieldCheck,
            color: "text-green-600",
        },
        {
            title: "Intermediate Certificates",
            value: countLevel("Intermediate"),
            icon: ShieldCheck,
            color: "text-green-600",
        },
        {
            title: "Advanced Certificates",
            value: countLevel("Advanced"),
            icon: ShieldCheck,
            color: "text-green-600",
        },
    ];

    // ==========================================
    // REAL PDF: VIEW AND DOWNLOAD
    // ==========================================

    const fetchCertificatePDF = async (cert) => {
        const token = getAdminToken();
        if (!token) {
            throw new Error("Admin token not found. Please log in again.");
        }

        const response = await fetch(
            `${API_BASE}/certificates/${encodeURIComponent(cert.id)}/pdf`,
            { headers: { Authorization: `Bearer ${token}` } }
        );

        if (!response.ok) {
            let detail = "";
            try {
                const body = await response.json();
                detail = typeof body.detail === "string" ? body.detail : "";
            } catch {
                // Server did not return JSON.
            }
            throw new Error(
                response.status === 401
                    ? "Session expired. Please log in again."
                    : response.status === 403
                        ? "Access denied. Verify the backend admin PDF permission."
                        : response.status === 404
                            ? "Certificate not found."
                            : detail || `PDF request failed (${response.status}).`
            );
        }

        const blob = await response.blob();
        if (!blob.size) throw new Error("The PDF file is empty.");
        return new Blob([blob], { type: "application/pdf" });
    };

    const downloadCertificate = async (cert) => {
        try {
            const blob = await fetchCertificatePDF(cert);
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${cert.id}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        } catch (err) {
            setError(err.message);
        }
    };

    const viewCertificate = async (cert) => {
        // Open synchronously to avoid the browser's popup blocker.
        const tab = window.open("", "_blank");
        if (!tab) {
            setError("Please allow pop-ups to view the certificate.");
            return;
        }
        try {
            const blob = await fetchCertificatePDF(cert);
            const url = URL.createObjectURL(blob);
            tab.location.replace(url);
            // Allow time for the built-in PDF viewer to load.
            window.setTimeout(() => URL.revokeObjectURL(url), 300000);
        } catch (err) {
            tab.close();
            setError(err.message);
        }
    };

    // ==========================================
    // PAGE
    // ==========================================

    return (
        <div className="w-full min-w-0 space-y-4">

            {/* HEADER */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">
                    Certificates Management
                </h1>
            </div>

            {/* ERROR */}
            {error && (
                <div
                    role="alert"
                    className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm"
                >
                    {error}
                </div>
            )}

            {/* LOADING */}
            {loading && (
                <p className="text-sm text-slate-500">
                    Loading certificates...
                </p>
            )}

            {/* STATISTICS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="bg-white rounded-xl border border-slate-200 shadow-sm p-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-slate-500">
                                    {stat.title}
                                </p>

                                <Icon
                                    size={22}
                                    className={stat.color}
                                />
                            </div>

                            <p className="text-2xl font-bold text-slate-900 mt-2">
                                {stat.value}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* CERTIFICATES TABLE */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">

                {/* TABLE HEADER */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Issued Certificates
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            View and manage certificates earned by learners
                        </p>
                    </div>

                    {/* SEARCH AND FILTER */}
                    <div className="flex flex-wrap gap-3">

                        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2">
                            <Search
                                size={18}
                                className="text-slate-400"
                            />

                            <input
                                type="text"
                                placeholder="Search certificates..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                className="outline-none bg-transparent text-sm w-40"
                            />
                        </div>

                        <select
                            value={levelFilter}
                            onChange={(e) =>
                                setLevelFilter(e.target.value)
                            }
                            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                        >
                            <option value="All">
                                All Levels
                            </option>
                            <option value="Beginner">
                                Beginner
                            </option>
                            <option value="Intermediate">
                                Intermediate
                            </option>
                            <option value="Advanced">
                                Advanced
                            </option>
                        </select>
                    </div>
                </div>

                {/* TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                {[
                                    "Certificate ID",
                                    "User",
                                    "Level",
                                    "Issue Date",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-3 py-3 font-semibold"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCertificates.map((cert) => (
                                <tr
                                    key={cert.id}
                                    className="border-t border-slate-100"
                                >

                                    {/* CERTIFICATE ID */}
                                    <td className="px-3 py-3 font-medium text-blue-600 break-all">
                                        {cert.id}
                                    </td>

                                    {/* USER */}
                                    <td className="px-3 py-3">
                                        <p className="font-medium text-slate-900">
                                            {cert.name}
                                        </p>

                                        <p className="text-xs text-slate-500 mt-1">
                                            {cert.email}
                                        </p>
                                    </td>

                                    {/* LEVEL */}
                                    <td className="px-3 py-3">
                                        {cert.level}
                                    </td>

                                    {/* ISSUE DATE */}
                                    <td className="px-3 py-3">
                                        {cert.issueDate}
                                    </td>

                                    {/* ACTIONS */}
                                    <td className="px-3 py-3">
                                        <div className="flex items-center gap-2">

                                            <button
                                                type="button"
                                                title="View certificate"
                                                onClick={() =>
                                                    viewCertificate(cert)
                                                }
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                            >
                                                <Eye size={18} />
                                            </button>

                                            <button
                                                type="button"
                                                title="Download PDF"
                                                onClick={() =>
                                                    downloadCertificate(cert)
                                                }
                                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                            >
                                                <Download size={18} />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {!loading &&
                                filteredCertificates.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="text-center py-8 text-slate-500"
                                        >
                                            No certificates found.
                                        </td>
                                    </tr>
                                )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}
