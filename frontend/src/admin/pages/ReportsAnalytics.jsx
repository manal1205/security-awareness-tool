
import { useState } from "react";
import {
    CheckCircle2,
    Clock3,
    AlertTriangle,
    BarChart3,
    Download,
    Search,
} from "lucide-react";

// Demo data - will be replaced by backend data.
const usersData = [
    {
        id: 1,
        name: "User 001",
        email: "user001@example.com",
        level: "Beginner",
        progress: 100,
        examPassed: true,
    },
    {
        id: 2,
        name: "User 002",
        email: "user002@example.com",
        level: "Intermediate",
        progress: 65,
        examPassed: false,
    },
    {
        id: 3,
        name: "User 003",
        email: "user003@example.com",
        level: "Advanced",
        progress: 100,
        examPassed: true,
    },
    {
        id: 4,
        name: "User 004",
        email: "user004@example.com",
        level: "Beginner",
        progress: 30,
        examPassed: false,
    },
    {
        id: 5,
        name: "User 005",
        email: "user005@example.com",
        level: "Intermediate",
        progress: 45,
        examPassed: false,
    },
];

const examsData = [
    { level: "Beginner", attempts: 20, passed: 16 },
    { level: "Intermediate", attempts: 15, passed: 9 },
    { level: "Advanced", attempts: 10, passed: 4 },
];

const levels = ["Beginner", "Intermediate", "Advanced"];

export default function ReportsAnalytics() {
    const [search, setSearch] = useState("");
    const [activeTab, setActiveTab] = useState("passed");

    const passedUsers = usersData.filter(
        (user) => user.examPassed
    );

    const notCompletedUsers = usersData.filter(
        (user) => user.progress < 100
    );

    const completedUsers = usersData.filter(
        (user) => user.progress === 100
    );

    const overallCompletion = Math.round(
        (completedUsers.length / usersData.length) * 100
    );

    const completionByLevel = levels.map((level) => {
        const levelUsers = usersData.filter(
            (user) => user.level === level
        );

        const completed = levelUsers.filter(
            (user) => user.progress === 100
        ).length;

        return {
            level,
            completed,
            total: levelUsers.length,
            percentage: levelUsers.length
                ? Math.round(
                    (completed / levelUsers.length) * 100
                )
                : 0,
        };
    });

    const difficultExams = examsData
        .map((exam) => {
            const failed = exam.attempts - exam.passed;

            return {
                ...exam,
                failed,
                failureRate: exam.attempts
                    ? Math.round(
                        (failed / exam.attempts) * 100
                    )
                    : 0,
            };
        })
        .sort((a, b) => b.failureRate - a.failureRate);

    const selectedUsers =
        activeTab === "passed"
            ? passedUsers
            : notCompletedUsers;

    const filteredUsers = selectedUsers.filter(
        (user) =>
            user.name.toLowerCase().includes(
                search.toLowerCase()
            ) ||
            user.email.toLowerCase().includes(
                search.toLowerCase()
            )
    );

    // Export CSV
    const exportCSV = () => {
        const rows = [
            [
                "User",
                "Email",
                "Level",
                "Progress",
                "Exam Result",
            ],
            ...usersData.map((user) => [
                user.name,
                user.email,
                user.level,
                `${user.progress}%`,
                user.examPassed ? "Passed" : "Not Passed",
            ]),
        ];

        const csv = rows
            .map((row) =>
                row
                    .map((value) =>
                        `"${String(value).replace(/"/g, '""')}"`
                    )
                    .join(",")
            )
            .join("\r\n");

        const blob = new Blob(
            ["\uFEFF" + csv],
            { type: "text/csv;charset=utf-8;" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "security-awareness-report.csv";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        URL.revokeObjectURL(url);
    };

    // Export PDF using browser print dialog
    const exportPDF = () => {
        window.print();
    };

    const statistics = [
        {
            title: "Passed Users",
            value: passedUsers.length,
            icon: CheckCircle2,
            color: "text-green-600",
        },
        {
            title: "Not Completed",
            value: notCompletedUsers.length,
            icon: Clock3,
            color: "text-orange-500",
        },
        {
            title: "Most Difficult Exam",
            value: difficultExams[0]?.level || "N/A",
            icon: AlertTriangle,
            color: "text-red-500",
        },
        {
            title: "Overall Completion",
            value: `${overallCompletion}%`,
            icon: BarChart3,
            color: "text-blue-600",
        },
    ];

    return (
        <div className="reports-page w-full min-w-0 space-y-6">

            {/* HEADER */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Reports & Analytics
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Monitor training completion and exam performance
                    </p>
                </div>

                <div className="flex gap-3 print:hidden">
                    <button
                        onClick={exportCSV}
                        className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                        <Download size={18} />
                        Export CSV
                    </button>

                    <button
                        onClick={exportPDF}
                        className="flex items-center gap-2 bg-white border border-slate-300 px-4 py-2 rounded-lg hover:bg-slate-50"
                    >
                        <Download size={18} />
                        Export PDF
                    </button>
                </div>
            </div>

            {/* STATISTICS CARDS */}
            <div className="report-stats grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statistics.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="report-card bg-white rounded-xl border border-slate-200 p-5 shadow-sm"
                        >
                            <div className="flex justify-between items-center gap-2">
                                <p className="text-sm text-slate-500">
                                    {stat.title}
                                </p>
                                <Icon size={22} className={stat.color} />
                            </div>

                            <h2 className="text-2xl font-bold text-slate-900 mt-5">
                                {stat.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* ANALYTICS */}
            <div className="report-analytics grid grid-cols-1 lg:grid-cols-2 gap-5">

                {/* COMPLETION RATE */}
                <div className="report-card bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">
                        Completion Rate by Level
                    </h2>

                    <p className="text-sm text-slate-500 mt-1 mb-6">
                        Training completion across learning levels
                    </p>

                    <div className="space-y-7">
                        {completionByLevel.map((item) => (
                            <div key={item.level}>
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-medium text-slate-700">
                                        {item.level}
                                    </span>

                                    <span className="text-sm text-slate-500">
                                        {item.percentage}% ({item.completed}/{item.total})
                                    </span>
                                </div>

                                <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-600 rounded-full"
                                        style={{
                                            width: `${item.percentage}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* MOST DIFFICULT EXAMS */}
                <div className="report-card bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900">
                        Most Difficult Exams
                    </h2>

                    <p className="text-sm text-slate-500 mt-1 mb-5">
                        Exams ranked by failure rate
                    </p>

                    <div className="space-y-3">
                        {difficultExams.map((exam, index) => (
                            <div
                                key={exam.level}
                                className="flex justify-between items-center gap-3 border border-slate-200 rounded-lg p-4"
                            >
                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {index + 1}. {exam.level} Exam
                                    </h3>

                                    <p className="text-xs text-slate-500 mt-1">
                                        {exam.failed} failed / {exam.attempts} attempts
                                    </p>
                                </div>

                                <span className="bg-red-50 text-red-600 rounded-full px-3 py-1 text-sm font-semibold">
                                    {exam.failureRate}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* USER REPORTS */}
            <div className="report-card bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">
                    User Reports
                </h2>

                <div className="flex flex-wrap justify-between items-center gap-4 mt-6 mb-5 print:hidden">
                    <div className="flex gap-5 border-b border-slate-200">
                        <button
                            onClick={() => {
                                setActiveTab("passed");
                                setSearch("");
                            }}
                            className={`pb-3 text-sm font-semibold border-b-2 ${activeTab === "passed"
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-slate-500"
                                }`}
                        >
                            Passed Users ({passedUsers.length})
                        </button>

                        <button
                            onClick={() => {
                                setActiveTab("notCompleted");
                                setSearch("");
                            }}
                            className={`pb-3 text-sm font-semibold border-b-2 ${activeTab === "notCompleted"
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-slate-500"
                                }`}
                        >
                            Not Completed ({notCompletedUsers.length})
                        </button>
                    </div>

                    <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2">
                        <Search size={18} className="text-slate-400" />

                        <input
                            type="text"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="outline-none text-sm bg-transparent"
                        />
                    </div>
                </div>

                {/* SCREEN TABLE */}
                <div className="overflow-x-auto print:hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                {[
                                    "User",
                                    "Email",
                                    "Level",
                                    "Progress",
                                    "Exam Result",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-4 py-3 font-semibold"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user) => (
                                <tr
                                    key={user.id}
                                    className="border-t border-slate-100"
                                >
                                    <td className="px-4 py-4 font-medium">
                                        {user.name}
                                    </td>

                                    <td className="px-4 py-4 text-slate-500">
                                        {user.email}
                                    </td>

                                    <td className="px-4 py-4">
                                        {user.level}
                                    </td>

                                    <td className="px-4 py-4">
                                        {user.progress}%
                                    </td>

                                    <td className="px-4 py-4">
                                        <span
                                            className={`px-3 py-1 rounded-full text-xs font-medium ${user.examPassed
                                                ? "bg-green-100 text-green-700"
                                                : "bg-slate-100 text-slate-600"
                                                }`}
                                        >
                                            {user.examPassed
                                                ? "Passed"
                                                : "Not Passed"}
                                        </span>
                                    </td>
                                </tr>
                            ))}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="text-center py-8 text-slate-500"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PDF TABLE: ALL USERS */}
                <div className="hidden print:block">
                    <p className="text-sm text-slate-600 mb-3">
                        Complete user performance report
                    </p>

                    <table className="w-full text-sm text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-100">
                                <th className="p-2 border">User</th>
                                <th className="p-2 border">Email</th>
                                <th className="p-2 border">Level</th>
                                <th className="p-2 border">Progress</th>
                                <th className="p-2 border">Exam Result</th>
                            </tr>
                        </thead>

                        <tbody>
                            {usersData.map((user) => (
                                <tr key={user.id}>
                                    <td className="p-2 border">{user.name}</td>
                                    <td className="p-2 border">{user.email}</td>
                                    <td className="p-2 border">{user.level}</td>
                                    <td className="p-2 border">{user.progress}%</td>
                                    <td className="p-2 border">
                                        {user.examPassed
                                            ? "Passed"
                                            : "Not Passed"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <p className="hidden print:block text-xs text-slate-500 text-center">
                Security Awareness Tool - Administrative Report
            </p>
        </div>
    );
}
