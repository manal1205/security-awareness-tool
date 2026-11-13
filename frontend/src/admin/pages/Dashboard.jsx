
import { useEffect, useState } from "react";
import {
    Users,
    BookOpen,
    ClipboardCheck,
    Award,
} from "lucide-react";

import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";

const API_URL = "http://127.0.0.1:8000";

const LEVEL_COLORS = {
    Advanced: "#22c55e",
    Beginner: "#3b82f6",
    Intermediate: "#f59e0b",
};

const getToken = () =>
    localStorage.getItem("access_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("adminToken") ||
    sessionStorage.getItem("access_token") ||
    sessionStorage.getItem("token");

function formatDate(value) {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return String(value);
    }

    return date.toLocaleString("fr-FR");
}

function StatCard({ title, value, icon: Icon, color }) {
    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm px-4 py-3 flex flex-col justify-between min-h-0">
            <div className="flex justify-between items-start gap-2">
                <span className="text-sm text-slate-500">
                    {title}
                </span>

                <Icon
                    size={25}
                    strokeWidth={2}
                    style={{ color }}
                />
            </div>

            <div className="text-2xl font-bold text-slate-950">
                {value}
            </div>
        </div>
    );
}

export default function Dashboard() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;

        async function loadDashboard() {
            try {
                const token = getToken();

                const headers = {
                    ...(token
                        ? { Authorization: `Bearer ${token}` }
                        : {}),
                };

                const endpoints = [
                    "/admin/dashboard/total-users",
                    "/admin/dashboard/completed-trainings",
                    "/admin/exams/results",
                    "/admin/certificates",
                    "/admin/dashboard/users-by-level",
                    "/admin/dashboard/training-trend",
                    "/admin/users",
                ];

                const responses = await Promise.all(
                    endpoints.map((endpoint) =>
                        fetch(`${API_URL}${endpoint}`, { headers })
                    )
                );

                for (const response of responses) {
                    if (!response.ok) {
                        throw new Error(
                            `Erreur API : ${response.status}`
                        );
                    }
                }

                const [
                    totalUsers,
                    completedTrainings,
                    exams,
                    certificates,
                    levels,
                    trend,
                    users,
                ] = await Promise.all(
                    responses.map((response) => response.json())
                );

                if (!mounted) return;

                setData({
                    totalUsers,
                    completedTrainings,
                    exams,
                    certificates,
                    levels,
                    trend,
                    users,
                });

                setError("");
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

        loadDashboard();

        return () => {
            mounted = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="p-5 text-slate-600">
                Loading dashboard...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-5 text-red-600">
                {error}
            </div>
        );
    }

    const users = Array.isArray(data?.users)
        ? data.users
        : [];

    const exams = Array.isArray(data?.exams)
        ? data.exams
        : Array.isArray(data?.exams?.results)
            ? data.exams.results
            : [];

    const certificates = Array.isArray(data?.certificates)
        ? data.certificates
        : Array.isArray(data?.certificates?.certificates)
            ? data.certificates.certificates
            : [];

    const totalUsers =
        data?.totalUsers?.totalUsers ?? users.length;

    const completedTrainings =
        data?.completedTrainings?.completedTrainings ?? 0;

    const passedExams = exams.filter(
        (exam) => exam.passed === true
    ).length;

    const examSuccessRate = exams.length
        ? Math.round((passedExams / exams.length) * 100)
        : 0;

    const certificatesIssued = certificates.length;

    const levelData = [
        {
            name: "Advanced",
            value: Number(data?.levels?.advanced ?? 0),
            color: LEVEL_COLORS.Advanced,
        },
        {
            name: "Beginner",
            value: Number(data?.levels?.beginner ?? 0),
            color: LEVEL_COLORS.Beginner,
        },
        {
            name: "Intermediate",
            value: Number(data?.levels?.intermediate ?? 0),
            color: LEVEL_COLORS.Intermediate,
        },
    ];

    const trendData = (
        Array.isArray(data?.trend?.trend)
            ? data.trend.trend
            : []
    ).map((item) => {
        const monthValue = String(item.month ?? "");

        let monthLabel = monthValue;

        if (/^\d{4}-\d{2}$/.test(monthValue)) {
            const [year, month] = monthValue.split("-");

            monthLabel = new Date(
                Number(year),
                Number(month) - 1,
                1
            ).toLocaleDateString("en-US", {
                month: "short",
            });
        }

        return {
            month: monthLabel,
            completedTrainings:
                Number(item.completedTrainings) || 0,
        };
    });

    const totalCompletedLessons = users.reduce(
        (sum, user) =>
            sum + (Number(user.completedLessons) || 0),
        0
    );

    const totalAvailableLessons = users.reduce(
        (sum, user) =>
            sum + (Number(user.totalLessons) || 0),
        0
    );

    const completedPercent = totalAvailableLessons
        ? Math.min(
            100,
            Math.round(
                (totalCompletedLessons /
                    totalAvailableLessons) *
                100
            )
        )
        : 0;

    const lessonProgress = [
        {
            name: "Completed lessons",
            value: completedPercent,
            color: "bg-green-500",
        },
        {
            name: "Remaining lessons",
            value: 100 - completedPercent,
            color: "bg-blue-500",
        },
    ];

    const recentUsers = [...users]
        .sort((a, b) => Number(b.id) - Number(a.id))
        .slice(0, 3);

    // Resolve user information from either the record or the /admin/users response.
    const getActivityUserName = (record) => {
        const relatedUser = users.find(
            (user) => String(user.id) === String(record.user_id ?? record.userId)
        );
        return (
            record.user_name ||
            record.userName ||
            record.full_name ||
            record.fullName ||
            record.user?.full_name ||
            record.user?.name ||
            relatedUser?.name ||
            relatedUser?.full_name ||
            "User"
        );
    };

    const activities = [
        ...exams.map((exam, index) => ({
            id: `exam-${exam.id ?? index}`,
            text: `${getActivityUserName(exam)} ${exam.passed ? "passed" : "completed"} ${exam.level || ""} exam`,
            date: exam.submitted_at || exam.submittedAt || exam.created_at || exam.createdAt,
        })),
        ...certificates.map((certificate, index) => ({
            id: `certificate-${certificate.id ?? index}`,
            text: `${getActivityUserName(certificate)} earned ${certificate.level || ""} certificate`,
            date: certificate.issued_at || certificate.issuedAt || certificate.created_at || certificate.createdAt,
        })),
    ]
        .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
        .slice(0, 3);

    return (
        <div className="w-full h-full min-h-0 bg-slate-100 px-4 py-3 overflow-hidden">
            <div className="h-full min-h-0 flex flex-col gap-3">

                {/* DASHBOARD TITLE - AGRANDI */}
                <h1 className="text-3xl font-bold text-slate-950 shrink-0">
                    Dashboard
                </h1>

                {/* STATISTICS */}
                <div className="grid grid-cols-4 gap-3 shrink-0">
                    <StatCard
                        title="Total Users"
                        value={totalUsers}
                        icon={Users}
                        color="#2563eb"
                    />

                    <StatCard
                        title="Completed Trainings"
                        value={completedTrainings}
                        icon={BookOpen}
                        color="#16a34a"
                    />

                    <StatCard
                        title="Exam Success Rate"
                        value={`${examSuccessRate}%`}
                        icon={ClipboardCheck}
                        color="#9333ea"
                    />

                    <StatCard
                        title="Certificates Issued"
                        value={certificatesIssued}
                        icon={Award}
                        color="#ea580c"
                    />
                </div>

                {/* CHARTS */}
                <div className="grid grid-cols-2 gap-3 flex-[1.15] min-h-0">

                    {/* TRAINING TREND */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 min-h-0 flex flex-col">
                        <h2 className="text-base font-bold text-slate-950 mb-2 shrink-0">
                            Training Completion Trend
                        </h2>

                        <div className="flex-1 min-h-0 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={trendData}
                                    margin={{
                                        top: 8,
                                        right: 12,
                                        left: -18,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#dbeafe"
                                    />

                                    <XAxis
                                        dataKey="month"
                                        tick={{
                                            fontSize: 11,
                                            fill: "#64748b",
                                        }}
                                        tickLine={false}
                                        axisLine={false}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        tick={{
                                            fontSize: 11,
                                            fill: "#64748b",
                                        }}
                                        tickLine={false}
                                        axisLine={false}
                                    />

                                    <Tooltip />

                                    <Line
                                        type="monotone"
                                        dataKey="completedTrainings"
                                        stroke="#2563eb"
                                        strokeWidth={2.5}
                                        dot={{
                                            r: 4,
                                            fill: "#ffffff",
                                            stroke: "#2563eb",
                                            strokeWidth: 2.5,
                                        }}
                                        activeDot={{ r: 5 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* USERS BY LEARNING LEVEL */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 min-h-0 flex flex-col">
                        <h2 className="text-base font-bold text-slate-950 mb-1 shrink-0">
                            Users by Learning Level
                        </h2>

                        <div className="flex-1 min-h-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={levelData}
                                        cx="50%"
                                        cy="46%"
                                        innerRadius={38}
                                        outerRadius={56}
                                        dataKey="value"
                                        nameKey="name"
                                        labelLine={false}
                                        label={({
                                            cx,
                                            cy,
                                            midAngle,
                                            innerRadius,
                                            outerRadius,
                                            value,
                                        }) => {
                                            if (!value) return null;

                                            const RADIAN = Math.PI / 180;

                                            const radius =
                                                (innerRadius + outerRadius) / 2;

                                            const x =
                                                cx +
                                                radius *
                                                Math.cos(-midAngle * RADIAN);

                                            const y =
                                                cy +
                                                radius *
                                                Math.sin(-midAngle * RADIAN);

                                            return (
                                                <text
                                                    x={x}
                                                    y={y}
                                                    fill="#ffffff"
                                                    textAnchor="middle"
                                                    dominantBaseline="central"
                                                    fontSize={12}
                                                    fontWeight="bold"
                                                >
                                                    {value}
                                                </text>
                                            );
                                        }}
                                    >
                                        {levelData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip />

                                    <Legend
                                        verticalAlign="bottom"
                                        height={28}
                                        iconType="square"
                                        wrapperStyle={{
                                            fontSize: "11px",
                                        }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* BOTTOM SECTION */}
                <div className="grid grid-cols-3 gap-3 flex-1 min-h-0">

                    {/* RECENT USERS */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 min-h-0 flex flex-col">
                        <h2 className="text-base font-bold text-slate-950 mb-2 shrink-0">
                            Recent Users
                        </h2>

                        <div className="flex-1 min-h-0 flex flex-col justify-around">
                            {recentUsers.length === 0 ? (
                                <p className="text-sm text-slate-400">
                                    No users found.
                                </p>
                            ) : (
                                recentUsers.map((user) => (
                                    <div
                                        key={user.id}
                                        className="flex items-center justify-between gap-2 border-b border-slate-100 last:border-0 py-1 min-h-0"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-900 truncate">
                                                {user.name}
                                            </p>

                                            <p className="text-xs text-slate-400 truncate">
                                                {user.email}
                                            </p>
                                        </div>

                                        <span className="text-xs font-semibold text-green-600 shrink-0">
                                            {user.skill}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* RECENT ACTIVITIES */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 min-h-0 flex flex-col">
                        <h2 className="text-base font-bold text-slate-950 mb-2 shrink-0">
                            Recent Activities
                        </h2>

                        <div className="flex-1 min-h-0 flex flex-col justify-around">
                            {activities.length === 0 ? (
                                <p className="text-sm text-slate-400">
                                    No recent activities.
                                </p>
                            ) : (
                                activities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="border-b border-slate-100 last:border-0 py-1 min-h-0"
                                    >
                                        <p className="text-sm text-slate-700 truncate">
                                            {activity.text}
                                        </p>

                                        <p className="text-xs text-slate-400">
                                            {formatDate(activity.date)}
                                        </p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* LESSON PROGRESS */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-3 min-h-0 flex flex-col">
                        <h2 className="text-base font-bold text-slate-950 mb-3 shrink-0">
                            Lesson Progress (current levels)
                        </h2>

                        <div className="space-y-4">
                            {lessonProgress.map((item) => (
                                <div key={item.name}>
                                    <div className="flex justify-between items-center gap-2 text-sm mb-1">
                                        <span className="text-slate-600">
                                            {item.name}
                                        </span>

                                        <span className="font-semibold text-slate-900">
                                            {item.value}%
                                        </span>
                                    </div>

                                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                        <div
                                            className={`${item.color} h-full rounded-full`}
                                            style={{
                                                width: `${item.value}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
