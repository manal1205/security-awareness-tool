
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

import {
    Users,
    BookOpen,
    ClipboardCheck,
    Award,
} from "lucide-react";

// DONNÉES DE DÉMONSTRATION
// Elles seront reliées au backend plus tard.

const stats = [
    {
        title: "Total Users",
        value: "250",
        icon: Users,
        color: "text-blue-600",
    },
    {
        title: "Completed Trainings",
        value: "180",
        icon: BookOpen,
        color: "text-green-600",
    },
    {
        title: "Exam Success Rate",
        value: "75%",
        icon: ClipboardCheck,
        color: "text-purple-600",
    },
    {
        title: "Certificates Issued",
        value: "95",
        icon: Award,
        color: "text-orange-600",
    },
];

// ÉVOLUTION DU TAUX DE FORMATIONS TERMINÉES
const trainingData = [
    { month: "Apr", rate: 30 },
    { month: "May", rate: 40 },
    { month: "Jun", rate: 48 },
    { month: "Jul", rate: 55 },
    { month: "Aug", rate: 65 },
    { month: "Sep", rate: 72 },
];

// RÉPARTITION DES UTILISATEURS PAR NIVEAU
const levelData = [
    { name: "Beginner", value: 120, color: "#3b82f6" },
    { name: "Intermediate", value: 85, color: "#f59e0b" },
    { name: "Advanced", value: 45, color: "#22c55e" },
];

// UTILISATEURS RÉCENTS
const recentUsers = [
    {
        name: "User 001",
        email: "user001@example.com",
        status: "Active",
    },
    {
        name: "User 002",
        email: "user002@example.com",
        status: "Active",
    },
];

// ACTIVITÉS RÉCENTES
const recentActivities = [
    {
        activity: "User completed Beginner training",
        time: "10 min ago",
    },
    {
        activity: "User passed Intermediate exam",
        time: "30 min ago",
    },
];

// PROGRESSION DES FORMATIONS
const trainingProgress = [
    {
        name: "Completed",
        value: 65,
        color: "bg-green-500",
    },
    {
        name: "In Progress",
        value: 25,
        color: "bg-blue-500",
    },
    {
        name: "Not Started",
        value: 10,
        color: "bg-orange-500",
    },
];

export default function Dashboard() {
    return (
        <div className="w-full min-w-0 flex flex-col gap-3">

            {/* TITRE */}
            <h1 className="text-2xl font-bold text-slate-900">
                Dashboard
            </h1>

            {/* STATISTIQUES */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="bg-white rounded-xl border border-slate-200 shadow-sm p-3"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-slate-500">
                                    {stat.title}
                                </p>

                                <Icon
                                    size={23}
                                    className={`shrink-0 ${stat.color}`}
                                />
                            </div>

                            <h2 className="text-2xl font-bold text-slate-900 mt-2">
                                {stat.value}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {/* GRAPHIQUES */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3 min-w-0">

                {/* ÉVOLUTION DES FORMATIONS */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 min-w-0">
                    <h2 className="text-base font-bold text-slate-900 mb-2">
                        Training Completion Trend
                    </h2>

                    <div className="h-[150px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart
                                data={trainingData}
                                margin={{
                                    top: 8,
                                    right: 12,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#e2e8f0"
                                />

                                <XAxis
                                    dataKey="month"
                                    tick={{ fontSize: 11 }}
                                />

                                <YAxis
                                    domain={[0, 100]}
                                    tickFormatter={(value) => `${value}%`}
                                    tick={{ fontSize: 11 }}
                                    width={45}
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        `${value}%`,
                                        "Completion Rate",
                                    ]}
                                />

                                <Line
                                    type="monotone"
                                    dataKey="rate"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    name="Completion Rate"
                                    dot={{ r: 3 }}
                                    activeDot={{ r: 5 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* RÉPARTITION PAR NIVEAU */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 min-w-0">
                    <h2 className="text-base font-bold text-slate-900 mb-2">
                        Users by Learning Level
                    </h2>

                    <div className="h-[150px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={levelData}
                                    cx="50%"
                                    cy="45%"
                                    innerRadius={30}
                                    outerRadius={48}
                                    dataKey="value"
                                    nameKey="name"
                                    paddingAngle={2}
                                    labelLine={false}
                                    label={({
                                        cx,
                                        cy,
                                        midAngle,
                                        innerRadius,
                                        outerRadius,
                                        value,
                                    }) => {
                                        const RADIAN = Math.PI / 180;
                                        const radius =
                                            innerRadius +
                                            (outerRadius - innerRadius) * 0.5;

                                        const x =
                                            cx +
                                            radius * Math.cos(-midAngle * RADIAN);

                                        const y =
                                            cy +
                                            radius * Math.sin(-midAngle * RADIAN);

                                        return (
                                            <text
                                                x={x}
                                                y={y}
                                                fill="#ffffff"
                                                textAnchor="middle"
                                                dominantBaseline="central"
                                                fontSize={11}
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
                                    height={24}
                                    wrapperStyle={{ fontSize: 11 }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* TROISIÈME LIGNE */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                {/* UTILISATEURS RÉCENTS */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 min-w-0">
                    <h2 className="text-base font-bold text-slate-900 mb-2">
                        Recent Users
                    </h2>

                    <div className="space-y-2">
                        {recentUsers.map((user) => (
                            <div
                                key={user.email}
                                className="flex justify-between items-center gap-2 border-b border-slate-100 pb-2 last:border-b-0"
                            >
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-slate-800">
                                        {user.name}
                                    </p>

                                    <p className="text-xs text-slate-500 truncate">
                                        {user.email}
                                    </p>
                                </div>

                                <span className="text-xs font-medium text-green-600">
                                    {user.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ACTIVITÉS RÉCENTES */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 min-w-0">
                    <h2 className="text-base font-bold text-slate-900 mb-2">
                        Recent Activities
                    </h2>

                    <div className="space-y-2">
                        {recentActivities.map((item, index) => (
                            <div
                                key={index}
                                className="border-b border-slate-100 pb-2 last:border-b-0"
                            >
                                <p className="text-sm text-slate-800">
                                    {item.activity}
                                </p>

                                <p className="text-xs text-slate-400 mt-1">
                                    {item.time}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* PROGRESSION DES FORMATIONS */}
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-3 min-w-0">
                    <h2 className="text-base font-bold text-slate-900 mb-2">
                        Training Progress
                    </h2>

                    <div className="space-y-2">
                        {trainingProgress.map((training) => (
                            <div key={training.name}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-600">
                                        {training.name}
                                    </span>

                                    <span className="font-semibold text-slate-800">
                                        {training.value}%
                                    </span>
                                </div>

                                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                    <div
                                        className={`${training.color} h-2 rounded-full`}
                                        style={{
                                            width: `${training.value}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

        </div>
    );
}
