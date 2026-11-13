
import { useEffect, useMemo, useState } from "react";
import {
    Award,
    BookOpenCheck,
    Download,
    FileText,
    Search,
    Target,
    Users,
} from "lucide-react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
} from "recharts";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const levels = ["Beginner", "Intermediate", "Advanced"];

const palette = {
    Beginner: "#3b82f6",
    Intermediate: "#f59e0b",
    Advanced: "#8b5cf6",
};

const certificateColors = {
    Beginner: "#3b82f6",
    Intermediate: "#8b5cf6",
    Advanced: "#10b981",
};

const card = "bg-white border border-slate-200 rounded-2xl shadow-sm";

const percentage = (n, d) =>
    d > 0 ? Math.round((100 * n) / d) : 0;

const capitalize = (value) =>
    String(value || "")
        .toLowerCase()
        .replace(/^./, (c) => c.toUpperCase());

function exportCsv(rows) {
    const headers = [
        "User",
        "Email",
        "Level",
        "Lessons Completed",
        "Total Lessons",
        "Progress",
        "Latest Exam Result",
        "Certificates",
    ];

    const values = rows.map((u) => [
        u.name,
        u.email,
        u.level,
        u.completed,
        u.total,
        `${percentage(u.completed, u.total)}%`,
        u.examStatus,
        u.certificates,
    ]);

    const csv = [headers, ...values]
        .map((row) =>
            row
                .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
                .join(",")
        )
        .join("\r\n");

    const url = URL.createObjectURL(
        new Blob(["\uFEFF", csv], {
            type: "text/csv;charset=utf-8",
        })
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "security-awareness-reports.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function ReportsAnalytics() {
    const [search, setSearch] = useState("");
    const [tab, setTab] = useState("all");
    const [rawUsers, setRawUsers] = useState([]);
    const [attempts, setAttempts] = useState([]);
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            setLoading(true);
            setError("");

            try {
                const token =
                    localStorage.getItem("access_token") ||
                    localStorage.getItem("token") ||
                    sessionStorage.getItem("access_token") ||
                    sessionStorage.getItem("token");

                if (!token) {
                    throw new Error(
                        "Session administrateur introuvable. Reconnectez-vous."
                    );
                }

                const paths = [
                    "/admin/users",
                    "/admin/exams/results",
                    "/admin/certificates",
                ];

                const responses = await Promise.all(
                    paths.map((path) =>
                        fetch(`${API_URL}${path}`, {
                            headers: {
                                Authorization: `Bearer ${token}`,
                            },
                            signal: controller.signal,
                        })
                    )
                );

                for (const response of responses) {
                    if (!response.ok) {
                        throw new Error(
                            response.status === 401 || response.status === 403
                                ? "Accès administrateur refusé. Reconnectez-vous."
                                : `Erreur API (${response.status}).`
                        );
                    }
                }

                const [u, a, c] = await Promise.all(
                    responses.map((r) => r.json())
                );

                if (
                    !Array.isArray(u) ||
                    !Array.isArray(a) ||
                    !Array.isArray(c)
                ) {
                    throw new Error("Format de réponse API inattendu.");
                }

                setRawUsers(u);
                setAttempts(a);
                setCertificates(c);
            } catch (e) {
                if (e.name !== "AbortError") {
                    setError(
                        e.message || "Impossible de charger les rapports."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        load();

        return () => controller.abort();
    }, []);

    const users = useMemo(
        () =>
            rawUsers.map((u) => {
                const userAttempts = attempts
                    .filter((a) => Number(a.userId) === Number(u.id))
                    .sort(
                        (a, b) =>
                            new Date(b.submittedAt) -
                            new Date(a.submittedAt) ||
                            Number(b.id) - Number(a.id)
                    );

                const latest = userAttempts[0];

                return {
                    id: u.id,
                    name: u.name || "Unknown",
                    email: u.email || "",
                    level: capitalize(u.skill),
                    completed: Number(u.completedLessons) || 0,
                    total: Number(u.totalLessons) || 0,
                    examStatus: latest
                        ? latest.passed
                            ? "Passed"
                            : "Not Passed"
                        : "Not Taken",
                    examPassed: latest
                        ? Boolean(latest.passed)
                        : false,
                    certificates: certificates.filter(
                        (c) => Number(c.userId) === Number(u.id)
                    ).length,
                };
            }),
        [rawUsers, attempts, certificates]
    );

    const levelProgress = levels.map((level) => {
        const group = users.filter((u) => u.level === level);

        const done = group.reduce(
            (s, u) => s + u.completed,
            0
        );

        const total = group.reduce(
            (s, u) => s + u.total,
            0
        );

        return {
            level,
            done,
            total,
            users: group.length,
            progress: percentage(done, total),
        };
    });

    const examRanking = levels
        .map((level) => {
            const group = attempts.filter(
                (a) => capitalize(a.level) === level
            );

            const passed = group.filter(
                (a) => a.passed
            ).length;

            return {
                level,
                attempts: group.length,
                passed,
                failed: group.length - passed,
                passRate: percentage(passed, group.length),
                failRate: percentage(
                    group.length - passed,
                    group.length
                ),
            };
        })
        .sort((a, b) => b.failRate - a.failRate);

    const certificateData = levels.map((level) => ({
        level,
        certificates: certificates.filter(
            (c) => capitalize(c.level) === level
        ).length,
    }));

    const certificateTotal = certificateData.reduce(
        (s, item) => s + item.certificates,
        0
    );

    const selectedUsers = users.filter(
        (u) =>
            tab === "all" ||
            (tab === "passed"
                ? u.examStatus === "Passed"
                : u.completed < u.total)
    );

    const filteredUsers = selectedUsers.filter((u) =>
        `${u.name} ${u.email}`
            .toLowerCase()
            .includes(search.trim().toLowerCase())
    );

    return (
        <div className="reports-page w-full min-w-0 bg-slate-50 text-slate-900 p-4 md:p-6 space-y-5">
            {/* HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-bold tracking-tight">
                    Reports &amp; Analytics
                </h1>

                <div className="flex flex-wrap gap-2 print:hidden">
                    <button
                        onClick={() => exportCsv(filteredUsers)}
                        disabled={loading || !!error}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        <Download size={16} />
                        Export CSV
                    </button>

                    <button
                        onClick={() => window.print()}
                        disabled={loading || !!error}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50"
                    >
                        <FileText size={16} />
                        Export PDF
                    </button>
                </div>
            </div>

            {loading && (
                <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                    Loading real analytics...
                </p>
            )}

            {error && (
                <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </p>
            )}

            {!loading && !error && (
                <>
                    {/* TOP CHARTS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {/* TRAINING PROGRESS */}
                        <section className={`${card} p-5`}>
                            <div className="flex gap-2 items-start mb-6">
                                <BookOpenCheck
                                    size={20}
                                    className="text-blue-600 mt-0.5"
                                />

                                <div>
                                    <h2 className="font-bold">
                                        Training Progress by Learning Level
                                    </h2>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Lesson completion among users currently in each level
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {levelProgress.map((item) => (
                                    <div key={item.level}>
                                        <div className="flex justify-between gap-3 mb-2">
                                            <span className="text-sm font-semibold">
                                                {item.level}{" "}
                                                <span className="font-normal text-slate-400">
                                                    ({item.users} users)
                                                </span>
                                            </span>

                                            <span className="text-sm font-semibold">
                                                {item.total
                                                    ? `${item.progress}%`
                                                    : "No users / lessons"}
                                            </span>
                                        </div>

                                        <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all"
                                                style={{
                                                    width: `${item.progress}%`,
                                                    backgroundColor: palette[item.level],
                                                }}
                                            />
                                        </div>

                                        <p className="text-xs text-slate-400 mt-1">
                                            {item.done} of {item.total} lessons completed
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* EXAM PERFORMANCE */}
                        <section className={`${card} p-5`}>
                            <div className="flex gap-2 items-start mb-4">
                                <Target
                                    size={20}
                                    className="text-violet-600 mt-0.5"
                                />

                                <div>
                                    <h2 className="font-bold">
                                        Exam Performance
                                    </h2>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Pass rates by learning level · actual exam attempts
                                    </p>
                                </div>
                            </div>

                            <div className="h-48 w-full">
                                <ResponsiveContainer
                                    width="100%"
                                    height="100%"
                                >
                                    <BarChart
                                        data={[...examRanking].sort(
                                            (a, b) =>
                                                levels.indexOf(a.level) -
                                                levels.indexOf(b.level)
                                        )}
                                        margin={{
                                            top: 8,
                                            right: 5,
                                            bottom: 0,
                                            left: -25,
                                        }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            stroke="#e2e8f0"
                                        />

                                        <XAxis
                                            dataKey="level"
                                            tick={{ fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />

                                        <YAxis
                                            domain={[0, 100]}
                                            tick={{ fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />

                                        <Tooltip
                                            formatter={(value) => `${value}%`}
                                        />

                                        <Bar
                                            dataKey="passRate"
                                            name="Pass rate"
                                            fill="#3b82f6"
                                            radius={[5, 5, 0, 0]}
                                            maxBarSize={42}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="border-t border-slate-100 pt-3 mt-1">
                                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                                    Most difficult exams
                                </h3>

                                <div className="space-y-2">
                                    {examRanking.map((exam, i) => (
                                        <div
                                            key={exam.level}
                                            className="flex justify-between items-center text-sm"
                                        >
                                            <span className="text-slate-700">
                                                {i + 1}. {exam.level}{" "}
                                                <span className="text-xs text-slate-400">
                                                    ({exam.failed}/{exam.attempts} failed)
                                                </span>
                                            </span>

                                            <span className="font-semibold text-rose-600">
                                                {exam.attempts
                                                    ? `${exam.failRate}%`
                                                    : "No attempts"}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* CERTIFICATES ANALYTICS */}
                    <section className={`${card} p-5`}>
                        <div className="flex gap-2 items-start mb-4">
                            <Award
                                size={20}
                                className="text-amber-600 mt-0.5"
                            />

                            <div>
                                <h2 className="font-bold">
                                    Certificates Analytics
                                </h2>

                                <p className="text-xs text-slate-500 mt-1">
                                    Distribution of issued certificates by learning level
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 py-3">
                            {certificateTotal > 0 ? (
                                <>
                                    <div className="relative w-56 h-56 shrink-0">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <PieChart>
                                                <Pie
                                                    data={certificateData}
                                                    dataKey="certificates"
                                                    nameKey="level"
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={62}
                                                    outerRadius={95}
                                                    paddingAngle={0}
                                                    stroke="none"
                                                >
                                                    {certificateData.map((item) => (
                                                        <Cell
                                                            key={item.level}
                                                            fill={
                                                                certificateColors[item.level]
                                                            }
                                                        />
                                                    ))}
                                                </Pie>

                                                <Tooltip
                                                    formatter={(value) => [
                                                        value,
                                                        "Certificates",
                                                    ]}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>

                                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                            <span className="text-3xl font-bold leading-none text-slate-900">
                                                {certificateTotal}
                                            </span>

                                            <span className="mt-1 text-sm text-slate-500">
                                                Total
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 text-sm">
                                        {certificateData.map((item) => (
                                            <div
                                                key={item.level}
                                                className="flex items-center gap-2"
                                            >
                                                <span
                                                    className="h-3 w-3 rounded-full shrink-0"
                                                    style={{
                                                        backgroundColor:
                                                            certificateColors[item.level],
                                                    }}
                                                />

                                                <span className="text-slate-700">
                                                    {item.level}
                                                </span>

                                                <span className="text-slate-400">
                                                    ({item.certificates})
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-slate-400 py-16">
                                    No certificates issued
                                </p>
                            )}
                        </div>
                    </section>

                    {/* USER PERFORMANCE */}
                    <section className={`${card} overflow-hidden`}>
                        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <Users
                                    size={20}
                                    className="text-blue-600"
                                />

                                <div>
                                    <h2 className="font-bold">
                                        User Performance
                                    </h2>

                                    <p className="text-xs text-slate-500 mt-1">
                                        Detailed learning and exam report
                                    </p>
                                </div>
                            </div>

                            <div className="relative print:hidden">
                                <Search
                                    size={16}
                                    className="absolute left-3 top-2.5 text-slate-400"
                                />

                                <input
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                    placeholder="Search name or email..."
                                    className="border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm w-56 max-w-full outline-none focus:border-blue-500"
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 px-5 pt-4 print:hidden">
                            {[
                                {
                                    id: "all",
                                    label: "All Users",
                                },
                                {
                                    id: "passed",
                                    label: "Passed Users",
                                },
                                {
                                    id: "incomplete",
                                    label: "Not Completed",
                                },
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => setTab(t.id)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${tab === t.id
                                        ? "bg-blue-600 text-white"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                        }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        <div className="overflow-x-auto p-5">
                            <table className="w-full min-w-[690px] text-sm text-left">
                                <thead className="bg-slate-50 text-slate-500">
                                    <tr>
                                        {[
                                            "User",
                                            "Level",
                                            "Lesson Progress",
                                            "Latest Exam Result",
                                            "Certificates",
                                        ].map((h) => (
                                            <th
                                                key={h}
                                                className="p-3 text-xs font-semibold"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredUsers.map((u) => (
                                        <tr
                                            key={u.id}
                                            className="border-t border-slate-100"
                                        >
                                            <td className="p-3">
                                                <div className="font-semibold text-slate-800">
                                                    {u.name}
                                                </div>

                                                <div className="text-xs text-slate-400">
                                                    {u.email}
                                                </div>
                                            </td>

                                            <td className="p-3">
                                                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium">
                                                    {u.level}
                                                </span>
                                            </td>

                                            <td className="p-3">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                                        <div
                                                            className="h-full bg-blue-500"
                                                            style={{
                                                                width: `${percentage(
                                                                    u.completed,
                                                                    u.total
                                                                )}%`,
                                                            }}
                                                        />
                                                    </div>

                                                    <span className="text-xs font-semibold">
                                                        {u.total
                                                            ? `${percentage(
                                                                u.completed,
                                                                u.total
                                                            )}%`
                                                            : "N/A"}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="p-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.examStatus === "Passed"
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : u.examStatus === "Not Passed"
                                                            ? "bg-amber-50 text-amber-700"
                                                            : "bg-slate-100 text-slate-500"
                                                        }`}
                                                >
                                                    {u.examStatus}
                                                </span>
                                            </td>

                                            <td className="p-3 font-semibold">
                                                {u.certificates}
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="p-8 text-center text-slate-400"
                                            >
                                                No users found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </>
            )}

            {!loading && !error && (
                <PrintableReport
                    levelProgress={levelProgress}
                    examRanking={examRanking}
                    certificateData={certificateData}
                    certificateTotal={certificateTotal}
                    users={filteredUsers}
                />
            )}
        </div>
    );
}

// Rapport PDF indépendant des graphiques affichés dans React.
function PrintableReport({
    levelProgress,
    examRanking,
    certificateData,
    certificateTotal,
    users,
}) {
    const sortedExams = [...examRanking].sort(
        (a, b) =>
            levels.indexOf(a.level) -
            levels.indexOf(b.level)
    );

    const circumference = 2 * Math.PI * 38;

    let offset = 0;

    const segments = certificateData
        .filter((item) => item.certificates > 0)
        .map((item) => {
            const length = certificateTotal
                ? (item.certificates / certificateTotal) *
                circumference
                : 0;

            const segment = {
                ...item,
                length,
                offset,
            };

            offset += length;

            return segment;
        });

    return (
        <>
            <style>{`
        .print-report {
          display: none;
        }

        @media print {
          @page {
            size: A4 portrait;
            margin: 11mm 12mm;
          }

          html, body, #root {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          body * {
            visibility: hidden !important;
          }

          .print-report,
          .print-report * {
            visibility: visible !important;
          }

          .print-report {
            display: block !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            font-family: Arial, sans-serif !important;
            font-size: 10pt !important;
            color: #0f172a !important;
            background: white !important;
          }

          /* Laisser les sections remplir les pages A4 naturellement.
             Aucun saut de page obligatoire entre les deux groupes. */
          .print-report .pdf-page {
            width: 100%;
            box-sizing: border-box;
            break-before: auto !important;
            break-after: auto !important;
            page-break-before: auto !important;
            page-break-after: auto !important;
            padding-top: 0 !important;
          }

          .print-report .pdf-section {
            border: 1px solid #e2e8f0;
            border-radius: 9px;
            padding: 11px 12px;
            margin: 10px 0;
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .print-report .pdf-title {
            font-size: 19pt;
            font-weight: 700;
            margin: 0 0 4px;
          }

          .print-report .pdf-subtitle {
            font-size: 9pt;
            color: #64748b;
            margin: 0 0 9px;
          }

          .print-report .pdf-heading {
            font-size: 12pt;
            font-weight: 700;
            margin: 0 0 10px;
          }

          .print-report .pdf-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            margin-bottom: 5px;
          }

          .print-report .pdf-muted {
            color: #64748b;
            font-size: 9pt;
          }

          .print-report .pdf-track {
            background: #e2e8f0;
            height: 10px;
            border-radius: 10px;
            overflow: hidden;
          }

          .print-report .pdf-fill {
            height: 100%;
            border-radius: 10px;
          }

          .print-report .pdf-level {
            margin-bottom: 12px;
          }

          .print-report .pdf-level:last-child {
            margin-bottom: 0;
          }

          .print-report .pdf-exam-chart {
            display: flex;
            align-items: flex-end;
            gap: 30px;
            height: 135px;
            border-bottom: 1px solid #cbd5e1;
            padding: 0 22px;
            margin-bottom: 20px;
          }

          .print-report .pdf-exam-col {
            height: 100%;
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: flex-end;
            position: relative;
          }

          .print-report .pdf-exam-bar {
            width: 50px;
            background: #3b82f6;
            border-radius: 5px 5px 0 0;
          }

          .print-report .pdf-exam-label {
            position: absolute;
            top: calc(100% + 5px);
            font-size: 9pt;
            white-space: nowrap;
          }

          .print-report .pdf-exam-number {
            font-size: 9pt;
            margin-bottom: 3px;
          }

          .print-report .pdf-certs {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 32px;
            padding: 8px 0;
          }

          .print-report .pdf-table {
            border-collapse: collapse;
            width: 100%;
            font-size: 8.5pt;
            table-layout: fixed;
          }

          .print-report .pdf-table th,
          .print-report .pdf-table td {
            text-align: left;
            padding: 7px 5px;
            border-bottom: 1px solid #e2e8f0;
            overflow-wrap: anywhere;
            vertical-align: top;
          }

          .print-report .pdf-table th {
            background: #f1f5f9;
            font-weight: 700;
          }

          .print-report .pdf-table tr {
            break-inside: avoid;
            page-break-inside: avoid;
          }

          .print-report .pdf-section-table {
            break-before: page !important;
            page-break-before: always !important;
            break-inside: avoid;
            page-break-inside: avoid;
            margin-top: 0 !important;
          }

          .print-report .pdf-section:first-child {
            margin-top: 0;
          }

          .print-report {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

            <div className="print-report" aria-hidden="true">
                {/* PAGE 1 */}
                <div className="pdf-page">
                    <div className="pdf-title">
                        Security Awareness Tool
                    </div>

                    <div className="pdf-subtitle">
                        Reports &amp; Analytics — Learning and examination results
                    </div>

                    <div className="pdf-section">
                        <div className="pdf-heading">
                            Training Progress by Learning Level
                        </div>

                        {levelProgress.map((item) => (
                            <div
                                className="pdf-level"
                                key={item.level}
                            >
                                <div className="pdf-row">
                                    <strong>
                                        {item.level}{" "}
                                        <span className="pdf-muted">
                                            ({item.users} users)
                                        </span>
                                    </strong>

                                    <strong>
                                        {item.total
                                            ? `${item.progress}%`
                                            : "No users / lessons"}
                                    </strong>
                                </div>

                                <div className="pdf-track">
                                    <div
                                        className="pdf-fill"
                                        style={{
                                            width: `${item.progress}%`,
                                            backgroundColor: palette[item.level],
                                        }}
                                    />
                                </div>

                                <div
                                    className="pdf-muted"
                                    style={{ marginTop: 4 }}
                                >
                                    {item.done} of {item.total} lessons completed
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pdf-section">
                        <div className="pdf-heading">
                            Exam Performance
                        </div>

                        <div
                            className="pdf-muted"
                            style={{ marginBottom: 10 }}
                        >
                            Pass rates by learning level — actual exam attempts
                        </div>

                        <div className="pdf-exam-chart">
                            {sortedExams.map((item) => (
                                <div
                                    className="pdf-exam-col"
                                    key={item.level}
                                >
                                    <div className="pdf-exam-number">
                                        {item.attempts
                                            ? `${item.passRate}%`
                                            : "N/A"}
                                    </div>

                                    <div
                                        className="pdf-exam-bar"
                                        style={{
                                            height: `${item.passRate * 1.15}px`,
                                        }}
                                    />

                                    <div className="pdf-exam-label">
                                        {item.level}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div
                            className="pdf-heading"
                            style={{
                                fontSize: "10pt",
                                marginTop: 24,
                            }}
                        >
                            Most Difficult Exams
                        </div>

                        {examRanking.map((item, i) => (
                            <div
                                className="pdf-row"
                                key={item.level}
                            >
                                <span>
                                    {i + 1}. {item.level}{" "}
                                    <span className="pdf-muted">
                                        ({item.failed}/{item.attempts} failed)
                                    </span>
                                </span>

                                <strong>
                                    {item.attempts
                                        ? `${item.failRate}%`
                                        : "No attempts"}
                                </strong>
                            </div>
                        ))}
                    </div>
                </div>

                {/* PAGE 2 */}
                <div className="pdf-page">
                    <div className="pdf-section">
                        <div className="pdf-heading">
                            Certificates Analytics
                        </div>

                        <div className="pdf-muted">
                            Distribution of issued certificates by learning level
                        </div>

                        <div className="pdf-certs">
                            {certificateTotal > 0 ? (
                                <svg
                                    viewBox="0 0 120 120"
                                    width="160"
                                    height="160"
                                    aria-label={`${certificateTotal} certificates`}
                                >
                                    <circle
                                        cx="60"
                                        cy="60"
                                        r="38"
                                        fill="none"
                                        stroke="#e2e8f0"
                                        strokeWidth="17"
                                    />

                                    {segments.map((item) => (
                                        <circle
                                            key={item.level}
                                            cx="60"
                                            cy="60"
                                            r="38"
                                            fill="none"
                                            stroke={
                                                certificateColors[item.level]
                                            }
                                            strokeWidth="17"
                                            strokeDasharray={`${item.length} ${circumference - item.length
                                                }`}
                                            strokeDashoffset={-item.offset}
                                            transform="rotate(-90 60 60)"
                                        />
                                    ))}

                                    <text
                                        x="60"
                                        y="60"
                                        textAnchor="middle"
                                        fontSize="24"
                                        fontWeight="bold"
                                        fill="#0f172a"
                                    >
                                        {certificateTotal}
                                    </text>

                                    <text
                                        x="60"
                                        y="76"
                                        textAnchor="middle"
                                        fontSize="11"
                                        fill="#64748b"
                                    >
                                        Total
                                    </text>
                                </svg>
                            ) : (
                                <span>No certificates issued</span>
                            )}

                            <div>
                                {certificateData.map((item) => (
                                    <div
                                        key={item.level}
                                        style={{
                                            marginBottom: 10,
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 8,
                                        }}
                                    >
                                        <span
                                            style={{
                                                display: "inline-block",
                                                height: 11,
                                                width: 11,
                                                borderRadius: "50%",
                                                background:
                                                    certificateColors[item.level],
                                            }}
                                        />

                                        <span>
                                            {item.level} ({item.certificates})
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="pdf-section pdf-section-table">
                        <div className="pdf-heading">
                            User Performance
                        </div>

                        <div
                            className="pdf-muted"
                            style={{ marginBottom: 10 }}
                        >
                            Detailed learning and examination report
                        </div>

                        <table className="pdf-table">
                            <thead>
                                <tr>
                                    <th style={{ width: "30%" }}>
                                        User
                                    </th>

                                    <th style={{ width: "17%" }}>
                                        Level
                                    </th>

                                    <th style={{ width: "18%" }}>
                                        Lesson Progress
                                    </th>

                                    <th style={{ width: "22%" }}>
                                        Latest Exam
                                    </th>

                                    <th style={{ width: "13%" }}>
                                        Certificates
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {users.map((item) => (
                                    <tr key={item.id}>
                                        <td>
                                            <strong>
                                                {item.name}
                                            </strong>

                                            <div className="pdf-muted">
                                                {item.email}
                                            </div>
                                        </td>

                                        <td>
                                            {item.level}
                                        </td>

                                        <td>
                                            {item.total
                                                ? `${percentage(
                                                    item.completed,
                                                    item.total
                                                )}%`
                                                : "N/A"}
                                        </td>

                                        <td>
                                            {item.examStatus}
                                        </td>

                                        <td>
                                            {item.certificates}
                                        </td>
                                    </tr>
                                ))}

                                {users.length === 0 && (
                                    <tr>
                                        <td colSpan="5">
                                            No users found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}
