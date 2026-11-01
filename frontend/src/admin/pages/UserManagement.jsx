
import { useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Check,
    Ban,
    Eye,
    BookOpen,
    Award,
    ClipboardCheck,
} from "lucide-react";

// Données de démonstration : remplacées plus tard par le backend.
const initialUsers = [
    {
        id: 1,
        name: "User 001",
        email: "user001@example.com",
        position: "Developer",
        status: "Active",
        skill: "Beginner",
        completedLessons: 5,
        totalLessons: 18,
        passedExams: 0,
        certificates: 0,
    },
    {
        id: 2,
        name: "User 002",
        email: "user002@example.com",
        position: "Teacher",
        status: "Active",
        skill: "Intermediate",
        completedLessons: 12,
        totalLessons: 18,
        passedExams: 1,
        certificates: 1,
    },
    {
        id: 3,
        name: "User 003",
        email: "user003@example.com",
        position: "Engineer",
        status: "Inactive",
        skill: "Advanced",
        completedLessons: 16,
        totalLessons: 18,
        passedExams: 2,
        certificates: 2,
    },
    {
        id: 4,
        name: "User 004",
        email: "user004@example.com",
        position: "Student",
        status: "Active",
        skill: "Beginner",
        completedLessons: 3,
        totalLessons: 18,
        passedExams: 0,
        certificates: 0,
    },
    {
        id: 5,
        name: "New Applicant",
        email: "applicant@example.com",
        position: "Designer",
        status: "Pending",
        skill: "Not Evaluated",
        completedLessons: 0,
        totalLessons: 18,
        passedExams: 0,
        certificates: 0,
    },
];

const emptyForm = {
    name: "",
    email: "",
    position: "",
    status: "Active",
};

const skillColor = {
    "Not Evaluated": "bg-slate-100 text-slate-600",
    Beginner: "bg-amber-100 text-amber-700",
    Intermediate: "bg-blue-100 text-blue-700",
    Advanced: "bg-green-100 text-green-700",
};

const statusColor = {
    Active: "text-green-600",
    Inactive: "text-red-500",
    Pending: "text-amber-600",
    Rejected: "text-slate-500",
};

// Calcul du pourcentage à partir des leçons terminées.
const getProgress = (user) => {
    if (!user.totalLessons) return 0;

    return Math.min(
        100,
        Math.max(
            0,
            Math.round(
                (user.completedLessons / user.totalLessons) * 100
            )
        )
    );
};

export default function UserManagement() {
    const [users, setUsers] = useState(initialUsers);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState({ ...emptyForm });
    const [selectedUserId, setSelectedUserId] = useState(null);

    const selectedUser = users.find(
        (user) => user.id === selectedUserId
    );

    const pendingCount = users.filter(
        (user) => user.status === "Pending"
    ).length;

    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            `${user.name} ${user.email} ${user.position}`
                .toLowerCase()
                .includes(search.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            user.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const openAdd = () => {
        setEditingId(null);
        setForm({ ...emptyForm });
        setShowModal(true);
    };

    const openEdit = (user) => {
        setEditingId(user.id);
        setForm({
            name: user.name,
            email: user.email,
            position: user.position,
            status: user.status,
        });
        setShowModal(true);
    };

    const saveUser = (event) => {
        event.preventDefault();

        const name = form.name.trim();
        const email = form.email.trim().toLowerCase();
        const position = form.position.trim();

        if (!name || !email || !position) return;

        const emailExists = users.some(
            (user) =>
                user.email.toLowerCase() === email &&
                user.id !== editingId
        );

        if (emailExists) {
            alert("This email already exists.");
            return;
        }

        const data = {
            name,
            email,
            position,
            status: form.status,
        };

        if (editingId !== null) {
            setUsers((prev) =>
                prev.map((user) =>
                    user.id === editingId
                        ? { ...user, ...data }
                        : user
                )
            );
        } else {
            setUsers((prev) => [
                ...prev,
                {
                    ...data,
                    id: crypto.randomUUID(),
                    skill: "Beginner",
                    completedLessons: 0,
                    totalLessons: 18,
                    passedExams: 0,
                    certificates: 0,
                },
            ]);
        }

        setShowModal(false);
    };

    const deleteUser = (id) => {
        if (
            window.confirm(
                "Are you sure you want to delete this user?"
            )
        ) {
            setUsers((prev) =>
                prev.filter((user) => user.id !== id)
            );

            if (selectedUserId === id) {
                setSelectedUserId(null);
            }
        }
    };

    const updateStatus = (id, status) => {
        setUsers((prev) =>
            prev.map((user) =>
                user.id === id && user.status === "Pending"
                    ? { ...user, status }
                    : user
            )
        );
    };

    return (
        <div className="w-full min-w-0 space-y-4">

            {/* PAGE HEADER */}
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h1 className="text-2xl font-bold text-slate-900">
                    User Management
                </h1>

                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                    <Plus size={18} />
                    Add User
                </button>
            </div>

            {/* MAIN CARD */}
            <div className="w-full min-w-0 bg-white border border-slate-200 rounded-xl shadow-sm p-3 lg:p-4">

                {/* FILTERS */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

                    <div className="flex flex-wrap items-center gap-3">
                        <h2 className="font-bold text-slate-900">
                            All Users ({users.length})
                        </h2>

                        {pendingCount > 0 && (
                            <span className="bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1 rounded-full">
                                {pendingCount} Pending
                            </span>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">

                        <select
                            aria-label="Filter users by status"
                            value={statusFilter}
                            onChange={(e) =>
                                setStatusFilter(e.target.value)
                            }
                            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                        >
                            <option value="All">All statuses</option>
                            <option value="Pending">Pending</option>
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                            <option value="Rejected">Rejected</option>
                        </select>

                        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2">
                            <Search
                                size={17}
                                className="text-slate-400 shrink-0"
                            />

                            <input
                                type="text"
                                placeholder="Search users..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                className="outline-none text-sm bg-transparent w-36 lg:w-44"
                            />
                        </div>

                    </div>
                </div>

                {/* TABLE - NO HORIZONTAL SCROLL */}
                <div className="w-full min-w-0">
                    <table className="w-full table-fixed text-xs lg:text-sm text-left">

                        <colgroup>
                            <col style={{ width: "13%" }} />
                            <col style={{ width: "19%" }} />
                            <col style={{ width: "17%" }} />
                            <col style={{ width: "9%" }} />
                            <col style={{ width: "13%" }} />
                            <col style={{ width: "15%" }} />
                            <col style={{ width: "14%" }} />
                        </colgroup>

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                {[
                                    "Name",
                                    "Email",
                                    "Professional Position",
                                    "Status",
                                    "Learning Level",
                                    "Training Progress",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-1.5 lg:px-2 py-3 font-semibold whitespace-normal break-words"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredUsers.map((user) => {
                                const progress = getProgress(user);

                                return (
                                    <tr
                                        key={user.id}
                                        className="border-t border-slate-100 hover:bg-slate-50"
                                    >

                                        {/* NAME */}
                                        <td className="px-1.5 lg:px-2 py-4 font-medium break-words">
                                            {user.name}
                                        </td>

                                        {/* EMAIL */}
                                        <td className="px-1.5 lg:px-2 py-4 text-slate-500 break-all">
                                            {user.email}
                                        </td>

                                        {/* POSITION */}
                                        <td className="px-1.5 lg:px-2 py-4 break-words">
                                            {user.position}
                                        </td>

                                        {/* STATUS */}
                                        <td className="px-1.5 lg:px-2 py-4 break-words">
                                            <span
                                                className={
                                                    statusColor[user.status] ||
                                                    "text-slate-600"
                                                }
                                            >
                                                {user.status}
                                            </span>
                                        </td>

                                        {/* LEVEL */}
                                        <td className="px-1.5 lg:px-2 py-4">
                                            <span
                                                className={`inline-block max-w-full px-2 py-1 rounded-lg text-xs font-medium break-words ${skillColor[user.skill] ||
                                                    skillColor["Not Evaluated"]
                                                    }`}
                                            >
                                                {user.skill}
                                            </span>
                                        </td>

                                        {/* TRAINING PROGRESS */}
                                        <td className="px-1.5 lg:px-2 py-4">
                                            <div className="w-full">
                                                <span className="text-xs text-slate-600">
                                                    {progress}%
                                                </span>

                                                <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                                                    <div
                                                        className="bg-blue-600 h-2 rounded-full"
                                                        style={{
                                                            width: `${progress}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </td>

                                        {/* ACTIONS */}
                                        <td className="px-1.5 lg:px-2 py-4">
                                            <div className="flex flex-wrap items-center gap-1.5 lg:gap-2">

                                                {user.status === "Pending" && (
                                                    <>
                                                        <button
                                                            onClick={() =>
                                                                updateStatus(user.id, "Active")
                                                            }
                                                            title="Approve registration"
                                                            aria-label={`Approve ${user.name}`}
                                                            className="text-green-600"
                                                        >
                                                            <Check size={17} />
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                updateStatus(user.id, "Rejected")
                                                            }
                                                            title="Reject registration"
                                                            aria-label={`Reject ${user.name}`}
                                                            className="text-orange-600"
                                                        >
                                                            <Ban size={17} />
                                                        </button>
                                                    </>
                                                )}

                                                <button
                                                    onClick={() =>
                                                        setSelectedUserId(user.id)
                                                    }
                                                    title="View Details"
                                                    aria-label={`View details of ${user.name}`}
                                                    className="text-indigo-600"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                                <button
                                                    onClick={() => openEdit(user)}
                                                    title="Edit User"
                                                    aria-label={`Edit ${user.name}`}
                                                    className="text-blue-600"
                                                >
                                                    <Pencil size={17} />
                                                </button>

                                                <button
                                                    onClick={() => deleteUser(user.id)}
                                                    title="Delete User"
                                                    aria-label={`Delete ${user.name}`}
                                                    className="text-red-500"
                                                >
                                                    <Trash2 size={17} />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}

                            {filteredUsers.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="text-center py-8 text-slate-500"
                                    >
                                        No users found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* VIEW DETAILS MODAL */}
            {selectedUser && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="User Details"
                    >

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                User Details
                            </h2>

                            <button
                                onClick={() =>
                                    setSelectedUserId(null)
                                }
                                aria-label="Close details"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="space-y-4">

                            <div className="bg-slate-50 p-4 rounded-lg">
                                <h3 className="font-bold text-lg">
                                    {selectedUser.name}
                                </h3>

                                <p className="text-sm text-slate-500 break-all">
                                    {selectedUser.email}
                                </p>

                                <p className="text-sm mt-2">
                                    Professional Position: {selectedUser.position}
                                </p>

                                <p className="text-sm">
                                    Status: {selectedUser.status}
                                </p>

                                <p className="text-sm">
                                    Learning Level: {selectedUser.skill}
                                </p>
                            </div>

                            <div>
                                <h3 className="font-semibold mb-2">
                                    Training Progress
                                </h3>

                                <div className="flex justify-between text-sm mb-2">
                                    <span>Overall Progress</span>
                                    <span>{getProgress(selectedUser)}%</span>
                                </div>

                                <div className="w-full bg-slate-200 rounded-full h-3">
                                    <div
                                        className="bg-blue-600 h-3 rounded-full"
                                        style={{
                                            width: `${getProgress(selectedUser)}%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                                <div className="bg-blue-50 rounded-lg p-3 text-center">
                                    <BookOpen
                                        className="mx-auto text-blue-600 mb-2"
                                        size={22}
                                    />

                                    <p className="text-xl font-bold">
                                        {selectedUser.completedLessons}/
                                        {selectedUser.totalLessons}
                                    </p>

                                    <p className="text-xs text-slate-600">
                                        Lessons Completed
                                    </p>
                                </div>

                                <div className="bg-green-50 rounded-lg p-3 text-center">
                                    <ClipboardCheck
                                        className="mx-auto text-green-600 mb-2"
                                        size={22}
                                    />

                                    <p className="text-xl font-bold">
                                        {selectedUser.passedExams}
                                    </p>

                                    <p className="text-xs text-slate-600">
                                        Exams Passed
                                    </p>
                                </div>

                                <div className="bg-amber-50 rounded-lg p-3 text-center">
                                    <Award
                                        className="mx-auto text-amber-600 mb-2"
                                        size={22}
                                    />

                                    <p className="text-xl font-bold">
                                        {selectedUser.certificates}
                                    </p>

                                    <p className="text-xs text-slate-600">
                                        Certificates
                                    </p>
                                </div>

                            </div>
                        </div>

                        <div className="flex justify-end mt-6">
                            <button
                                onClick={() =>
                                    setSelectedUserId(null)
                                }
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                            >
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

            {/* ADD / EDIT MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label={
                            editingId !== null
                                ? "Edit User"
                                : "Add New User"
                        }
                    >

                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold">
                                {editingId !== null
                                    ? "Edit User"
                                    : "Add New User"}
                            </h2>

                            <button
                                onClick={() => setShowModal(false)}
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={saveUser} className="space-y-4">

                            {[
                                {
                                    key: "name",
                                    label: "Full Name",
                                    type: "text",
                                },
                                {
                                    key: "email",
                                    label: "Email",
                                    type: "email",
                                },
                                {
                                    key: "position",
                                    label: "Professional Position",
                                    type: "text",
                                },
                            ].map((field) => (
                                <div key={field.key}>
                                    <label
                                        htmlFor={`user-${field.key}`}
                                        className="block text-sm font-medium mb-1"
                                    >
                                        {field.label}
                                    </label>

                                    <input
                                        id={`user-${field.key}`}
                                        required
                                        type={field.type}
                                        value={form[field.key]}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                [field.key]: e.target.value,
                                            })
                                        }
                                        className="w-full border border-slate-300 rounded-lg p-2 outline-blue-500"
                                    />
                                </div>
                            ))}

                            <div>
                                <label
                                    htmlFor="user-status"
                                    className="block text-sm font-medium mb-1"
                                >
                                    Status
                                </label>

                                <select
                                    id="user-status"
                                    value={form.status}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            status: e.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-lg p-2"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                    <option value="Pending">Pending</option>
                                    <option value="Rejected">Rejected</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 pt-2">

                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    {editingId !== null
                                        ? "Save Changes"
                                        : "Add User"}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
