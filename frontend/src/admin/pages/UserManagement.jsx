
import { useEffect, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Eye,
    BookOpen,
    Award,
    ClipboardCheck,
} from "lucide-react";

// ==============================
// FASTAPI
// ==============================

const API_URL = "http://127.0.0.1:8000";

// ==============================
// PROFESSIONAL POSITIONS
// ==============================

const POSITIONS = [
    ["employee", "Employee"],
    ["manager", "Manager"],
    ["team_leader", "Team Leader"],
    ["it_security", "IT / Security Staff"],
    ["student", "Student"],
    ["other", "Other"],
];

// ==============================
// SKILL COLORS
// ==============================

const skillColor = {
    "Not Evaluated": "bg-slate-100 text-slate-600",
    Beginner: "bg-amber-100 text-amber-700",
    Intermediate: "bg-blue-100 text-blue-700",
    Advanced: "bg-green-100 text-green-700",
};

// ==============================
// HELPERS
// ==============================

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

const getPositionLabel = (value) => {
    return (
        POSITIONS.find(([code]) => code === value)?.[1] ||
        value ||
        "—"
    );
};

const getApiError = async (response) => {
    const body = await response.json().catch(() => ({}));
    const detail = body.detail;

    if (Array.isArray(detail)) {
        return detail.map((item) => item.msg).join("; ");
    }

    if (typeof detail === "string") {
        return detail;
    }

    return `Erreur API (${response.status}).`;
};

// ==============================
// USER MANAGEMENT COMPONENT
// ==============================

export default function UserManagement() {

    // ==============================
    // USERS
    // ==============================

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);
    const [actionSuccess, setActionSuccess] = useState("");

    // ==============================
    // ADD USER / INVITATION
    // ==============================

    const [showInviteModal, setShowInviteModal] =
        useState(false);

    const [inviteForm, setInviteForm] = useState({
        full_name: "",
        email: "",
        professional_position: "",
    });

    const [inviteSending, setInviteSending] =
        useState(false);

    const [inviteError, setInviteError] = useState("");

    // ==============================
    // EDIT USER
    // ==============================

    const [editingUserId, setEditingUserId] =
        useState(null);

    const [editForm, setEditForm] = useState({
        full_name: "",
        email: "",
        professional_position: "",
    });

    const [editSaving, setEditSaving] = useState(false);
    const [editError, setEditError] = useState("");

    // ==============================
    // DELETE USER
    // ==============================

    const [userToDelete, setUserToDelete] =
        useState(null);

    const [deleteLoading, setDeleteLoading] =
        useState(false);

    const [deleteError, setDeleteError] =
        useState("");

    // ==============================
    // SEARCH AND DETAILS
    // ==============================

    const [search, setSearch] = useState("");

    const [selectedUserId, setSelectedUserId] =
        useState(null);

    const selectedUser = users.find(
        (user) => user.id === selectedUserId
    );

    const filteredUsers = users.filter((user) => {
        const text = [
            user.name,
            user.email,
            user.position,
            getPositionLabel(user.position),
        ]
            .join(" ")
            .toLowerCase();

        return text.includes(search.toLowerCase());
    });

    // ==============================
    // LOAD USERS FROM FASTAPI
    // ==============================

    useEffect(() => {
        const controller = new AbortController();

        const loadUsers = async () => {
            setLoading(true);
            setLoadError("");

            try {
                const token =
                    localStorage.getItem("access_token");

                if (!token) {
                    throw new Error(
                        "Session introuvable. Connectez-vous comme administrateur."
                    );
                }

                const response = await fetch(
                    `${API_URL}/admin/users`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    if (response.status === 401) {
                        throw new Error(
                            "Session expirée. Reconnectez-vous."
                        );
                    }

                    if (response.status === 403) {
                        throw new Error(
                            "Accès réservé à l'administrateur."
                        );
                    }

                    throw new Error(
                        await getApiError(response)
                    );
                }

                const data = await response.json();

                if (!Array.isArray(data)) {
                    throw new Error(
                        "Réponse API inattendue."
                    );
                }

                // Certificates comes from FastAPI.
                // It counts certificates actually issued
                // and saved in the database.
                setUsers(
                    data.map((user) => ({
                        ...user,
                        certificates: user.certificates ?? 0,
                    }))
                );

            } catch (error) {
                if (error.name !== "AbortError") {
                    setLoadError(
                        error.message ||
                        "Impossible de charger les utilisateurs."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadUsers();

        return () => controller.abort();

    }, [reloadKey]);

    // ==============================
    // SEND INVITATION
    // ==============================

    const sendInvitation = async (event) => {
        event.preventDefault();

        if (inviteSending) return;

        setInviteError("");
        setActionSuccess("");
        setInviteSending(true);

        try {
            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Session expirée. Reconnectez-vous comme administrateur."
                );
            }

            const response = await fetch(
                `${API_URL}/admin/invitations`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        full_name: inviteForm.full_name.trim(),
                        email: inviteForm.email.trim(),
                        professional_position:
                            inviteForm.professional_position,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error(
                    await getApiError(response)
                );
            }

            setActionSuccess(
                `Invitation envoyée à ${inviteForm.email.trim()}. Le compte sera créé après activation.`
            );

            setShowInviteModal(false);

            setInviteForm({
                full_name: "",
                email: "",
                professional_position: "",
            });

            setReloadKey((key) => key + 1);

        } catch (error) {
            setInviteError(
                error.message ||
                "Impossible d'envoyer l'invitation."
            );
        } finally {
            setInviteSending(false);
        }
    };

    // ==============================
    // OPEN EDIT USER MODAL
    // ==============================

    const openEditModal = (user) => {
        setEditError("");
        setActionSuccess("");

        setEditForm({
            full_name: user.name || "",
            email: user.email || "",
            professional_position:
                POSITIONS.find(
                    ([code]) => code === user.position
                )?.[0] || "",
        });

        setEditingUserId(user.id);
    };

    const closeEditModal = () => {
        if (editSaving) return;

        setEditingUserId(null);
        setEditError("");
    };

    // ==============================
    // SAVE EDIT USER TO FASTAPI
    // ==============================

    const saveEditUser = async (event) => {
        event.preventDefault();

        if (editSaving || editingUserId === null) {
            return;
        }

        setEditError("");
        setActionSuccess("");
        setEditSaving(true);

        try {
            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Session expirée. Reconnectez-vous comme administrateur."
                );
            }

            const payload = {
                full_name: editForm.full_name.trim(),
                email: editForm.email.trim().toLowerCase(),
                professional_position:
                    editForm.professional_position,
            };

            if (
                !payload.full_name ||
                !payload.email ||
                !payload.professional_position
            ) {
                throw new Error(
                    "Tous les champs sont obligatoires."
                );
            }

            const response = await fetch(
                `${API_URL}/admin/users/${editingUserId}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                }
            );

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error(
                        "Session expirée. Reconnectez-vous."
                    );
                }

                if (response.status === 403) {
                    throw new Error(
                        "Accès réservé à l'administrateur."
                    );
                }

                throw new Error(
                    await getApiError(response)
                );
            }

            const updatedUser = await response.json();

            setUsers((previousUsers) =>
                previousUsers.map((user) =>
                    user.id === editingUserId
                        ? {
                            ...user,
                            name: updatedUser.name,
                            email: updatedUser.email,
                            position: updatedUser.position,
                        }
                        : user
                )
            );

            setEditingUserId(null);

            setEditForm({
                full_name: "",
                email: "",
                professional_position: "",
            });

            setActionSuccess(
                "User updated successfully."
            );

            setReloadKey((key) => key + 1);

        } catch (error) {
            setEditError(
                error.message ||
                "Impossible de modifier cet utilisateur."
            );
        } finally {
            setEditSaving(false);
        }
    };

    // ==============================
    // OPEN DELETE USER MODAL
    // ==============================

    const openDeleteModal = (user) => {
        setDeleteError("");
        setActionSuccess("");
        setUserToDelete(user);
    };

    const closeDeleteModal = () => {
        if (deleteLoading) return;

        setUserToDelete(null);
        setDeleteError("");
    };

    // ==============================
    // DELETE USER FROM FASTAPI
    // ==============================

    const deleteUser = async () => {
        if (!userToDelete || deleteLoading) return;

        setDeleteLoading(true);
        setDeleteError("");
        setActionSuccess("");

        try {
            const token =
                localStorage.getItem("access_token");

            if (!token) {
                throw new Error(
                    "Session expirée. Reconnectez-vous comme administrateur."
                );
            }

            const response = await fetch(
                `${API_URL}/admin/users/${userToDelete.id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error(
                        "Session expirée. Reconnectez-vous."
                    );
                }

                if (response.status === 403) {
                    throw new Error(
                        "Accès réservé à l'administrateur."
                    );
                }

                throw new Error(
                    await getApiError(response)
                );
            }

            const deletedUserId = userToDelete.id;

            // Remove user from table immediately
            setUsers((previousUsers) =>
                previousUsers.filter(
                    (user) => user.id !== deletedUserId
                )
            );

            if (selectedUserId === deletedUserId) {
                setSelectedUserId(null);
            }

            setUserToDelete(null);

            setActionSuccess(
                "User deleted permanently."
            );

            // Refresh data from FastAPI
            setReloadKey((key) => key + 1);

        } catch (error) {
            setDeleteError(
                error.message ||
                "Impossible de supprimer cet utilisateur."
            );
        } finally {
            setDeleteLoading(false);
        }
    };

    // ==============================
    // RENDER
    // ==============================

    return (
        <div className="w-full min-w-0 space-y-4">

            {/* PAGE HEADER */}
            <div className="flex flex-wrap justify-between items-center gap-3">

                <h1 className="text-3xl font-bold text-slate-900">
                    User Management
                </h1>

                <button
                    type="button"
                    onClick={() => {
                        setInviteError("");
                        setShowInviteModal(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    <Plus size={18} />
                    Add User
                </button>

            </div>

            {/* ERROR MESSAGE */}
            {loadError && (
                <div
                    role="alert"
                    className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2"
                >
                    <span>{loadError}</span>

                    <button
                        type="button"
                        onClick={() =>
                            setReloadKey((n) => n + 1)
                        }
                        className="underline font-semibold"
                    >
                        Retry
                    </button>
                </div>
            )}

            {/* SUCCESS MESSAGE */}
            {actionSuccess && (
                <p
                    role="status"
                    className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg p-3"
                >
                    {actionSuccess}
                </p>
            )}

            {/* MAIN CARD */}
            <div className="w-full min-w-0 bg-white border border-slate-200 rounded-xl shadow-sm p-3 lg:p-4">

                {/* FILTERS */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

                    <h2 className="font-bold text-slate-900">
                        All Users ({users.length})
                    </h2>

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

                {/* USERS TABLE */}
                <div className="w-full min-w-0 overflow-x-auto">

                    <table className="w-full table-fixed text-sm text-left">

                        <colgroup>
                            <col style={{ width: "17%" }} />
                            <col style={{ width: "26%" }} />
                            <col style={{ width: "18%" }} />
                            <col style={{ width: "13%" }} />
                            <col style={{ width: "17%" }} />
                            <col style={{ width: "9%" }} />
                        </colgroup>

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                {[
                                    "Name",
                                    "Email",
                                    "Professional Position",
                                    "Learning Level",
                                    "Training Progress",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-1 py-3 font-semibold whitespace-normal break-words"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {!loading &&
                                !loadError &&
                                filteredUsers.map((user) => {

                                    const progress = getProgress(user);

                                    return (
                                        <tr
                                            key={user.id}
                                            className="border-t border-slate-100 hover:bg-slate-50"
                                        >

                                            {/* NAME */}
                                            <td className="px-1 py-4 font-medium break-words">
                                                {user.name}
                                            </td>

                                            {/* EMAIL */}
                                            <td className="px-1 py-4 text-slate-500 text-sm break-all">
                                                {user.email}
                                            </td>

                                            {/* POSITION */}
                                            <td className="px-1 py-4 break-words">
                                                {getPositionLabel(user.position)}
                                            </td>

                                            {/* LEVEL */}
                                            <td className="px-1 py-4">
                                                <span
                                                    className={`inline-block max-w-full px-2 py-1 rounded-lg text-xs font-medium break-words ${skillColor[user.skill] ||
                                                        skillColor["Not Evaluated"]
                                                        }`}
                                                >
                                                    {user.skill}
                                                </span>
                                            </td>

                                            {/* TRAINING PROGRESS */}
                                            <td className="px-1 py-4">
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
                                            <td className="px-1 py-4">
                                                <div className="flex flex-nowrap items-center gap-1">

                                                    {/* VIEW DETAILS */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSelectedUserId(user.id)
                                                        }
                                                        title="View Details"
                                                        aria-label={`View details of ${user.name}`}
                                                        className="text-indigo-600 hover:text-indigo-800"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    {/* EDIT USER */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(user)
                                                        }
                                                        title="Edit User"
                                                        aria-label={`Edit ${user.name}`}
                                                        className="text-blue-600 hover:text-blue-800 shrink-0"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    {/* DELETE USER */}
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openDeleteModal(user)
                                                        }
                                                        title="Delete User"
                                                        aria-label={`Delete ${user.name}`}
                                                        className="text-red-500 hover:text-red-700 shrink-0"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    );
                                })}

                            {loading && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="text-center py-8 text-slate-500"
                                    >
                                        Loading users...
                                    </td>
                                </tr>
                            )}

                            {!loading &&
                                !loadError &&
                                filteredUsers.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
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

            {/* ==============================
                ADD USER / INVITATION MODAL
               ============================== */}

            {showInviteModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

                    <div
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Invite a User"
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2 className="text-xl font-bold text-slate-900">
                                Invite a User
                            </h2>

                            <button
                                type="button"
                                disabled={inviteSending}
                                onClick={() =>
                                    setShowInviteModal(false)
                                }
                                aria-label="Close invitation form"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <p className="text-sm text-slate-500 mb-4">
                            An activation link will be sent by email.
                            The account is created after activation.
                        </p>

                        <form
                            onSubmit={sendInvitation}
                            className="space-y-4"
                        >

                            <div>
                                <label
                                    htmlFor="invite-name"
                                    className="block text-sm font-semibold mb-1"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="invite-name"
                                    type="text"
                                    required
                                    maxLength={150}
                                    value={inviteForm.full_name}
                                    onChange={(e) =>
                                        setInviteForm((prev) => ({
                                            ...prev,
                                            full_name: e.target.value,
                                        }))
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    placeholder="Full name"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="invite-email"
                                    className="block text-sm font-semibold mb-1"
                                >
                                    Email Address
                                </label>

                                <input
                                    id="invite-email"
                                    type="email"
                                    required
                                    value={inviteForm.email}
                                    onChange={(e) =>
                                        setInviteForm((prev) => ({
                                            ...prev,
                                            email: e.target.value,
                                        }))
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    placeholder="name@example.com"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="invite-position"
                                    className="block text-sm font-semibold mb-1"
                                >
                                    Professional Position
                                </label>

                                <select
                                    id="invite-position"
                                    required
                                    value={inviteForm.professional_position}
                                    onChange={(e) =>
                                        setInviteForm((prev) => ({
                                            ...prev,
                                            professional_position:
                                                e.target.value,
                                        }))
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    <option value="">
                                        Select a position
                                    </option>

                                    {POSITIONS.map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {inviteError && (
                                <p
                                    role="alert"
                                    className="text-sm text-red-700 bg-red-50 rounded-lg p-3"
                                >
                                    {inviteError}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 pt-2">

                                <button
                                    type="button"
                                    disabled={inviteSending}
                                    onClick={() =>
                                        setShowInviteModal(false)
                                    }
                                    className="px-4 py-2 border rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={inviteSending}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {inviteSending
                                        ? "Sending..."
                                        : "Send Invitation"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* ==============================
                EDIT USER MODAL
               ============================== */}

            {editingUserId !== null && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

                    <div
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit User"
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2 className="text-xl font-bold text-slate-900">
                                Edit User
                            </h2>

                            <button
                                type="button"
                                disabled={editSaving}
                                onClick={closeEditModal}
                                aria-label="Close edit form"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <p className="text-sm text-slate-500 mb-5">
                            Update user information. Training
                            progress and exam results will not
                            be changed.
                        </p>

                        <form
                            onSubmit={saveEditUser}
                            className="space-y-4"
                        >

                            {/* FULL NAME */}
                            <div>
                                <label
                                    htmlFor="edit-name"
                                    className="block text-sm font-semibold mb-1"
                                >
                                    Full Name
                                </label>

                                <input
                                    id="edit-name"
                                    type="text"
                                    required
                                    maxLength={150}
                                    value={editForm.full_name}
                                    disabled={editSaving}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            full_name: e.target.value,
                                        }))
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    placeholder="Full name"
                                />
                            </div>

                            {/* EMAIL */}
                            <div>
                                <label
                                    htmlFor="edit-email"
                                    className="block text-sm font-semibold mb-1"
                                >
                                    Email Address
                                </label>

                                <input
                                    id="edit-email"
                                    type="email"
                                    required
                                    value={editForm.email}
                                    disabled={editSaving}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            email: e.target.value,
                                        }))
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                                    placeholder="name@example.com"
                                />
                            </div>

                            {/* PROFESSIONAL POSITION */}
                            <div>
                                <label
                                    htmlFor="edit-position"
                                    className="block text-sm font-semibold mb-1"
                                >
                                    Professional Position
                                </label>

                                <select
                                    id="edit-position"
                                    required
                                    disabled={editSaving}
                                    value={editForm.professional_position}
                                    onChange={(e) =>
                                        setEditForm((prev) => ({
                                            ...prev,
                                            professional_position:
                                                e.target.value,
                                        }))
                                    }
                                    className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                                >
                                    <option value="">
                                        Select a position
                                    </option>

                                    {POSITIONS.map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* ERROR */}
                            {editError && (
                                <p
                                    role="alert"
                                    className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3"
                                >
                                    {editError}
                                </p>
                            )}

                            {/* BUTTONS */}
                            <div className="flex justify-end gap-3 pt-3">

                                <button
                                    type="button"
                                    disabled={editSaving}
                                    onClick={closeEditModal}
                                    className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={editSaving}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {editSaving
                                        ? "Saving..."
                                        : "Save Changes"}
                                </button>

                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* ==============================
                VIEW DETAILS MODAL
               ============================== */}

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
                                type="button"
                                onClick={() =>
                                    setSelectedUserId(null)
                                }
                                aria-label="Close details"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <div className="space-y-4">

                            {/* USER INFORMATION */}
                            <div className="bg-slate-50 p-4 rounded-lg">

                                <h3 className="font-bold text-lg">
                                    {selectedUser.name}
                                </h3>

                                <p className="text-sm text-slate-500 break-all">
                                    {selectedUser.email}
                                </p>

                                <p className="text-sm mt-2">
                                    Professional Position:{" "}
                                    {getPositionLabel(selectedUser.position)}
                                </p>

                                <p className="text-sm">
                                    Learning Level: {selectedUser.skill}
                                </p>

                            </div>

                            {/* TRAINING PROGRESS */}
                            <div>

                                <h3 className="font-semibold mb-2">
                                    Training Progress
                                </h3>

                                <div className="flex justify-between text-sm mb-2">

                                    <span>
                                        Current Level Progress
                                    </span>

                                    <span>
                                        {getProgress(selectedUser)}%
                                    </span>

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

                            {/* STATISTICS */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                                {/* LESSONS */}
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

                                {/* EXAMS */}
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

                                {/* CERTIFICATES */}
                                <div className="bg-amber-50 rounded-lg p-3 text-center">

                                    <Award
                                        className="mx-auto text-amber-600 mb-2"
                                        size={22}
                                    />

                                    <p className="text-xl font-bold">
                                        {selectedUser.certificates ?? "—"}
                                    </p>

                                    <p className="text-xs text-slate-600">
                                        Certificates
                                    </p>

                                </div>

                            </div>
                        </div>

                        <div className="flex justify-end mt-6">

                            <button
                                type="button"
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

            {/* ==============================
                DELETE USER CONFIRMATION MODAL
               ============================== */}

            {userToDelete && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">

                    <div
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-user-title"
                        aria-describedby="delete-user-description"
                    >

                        {/* HEADER */}
                        <div className="flex justify-between items-center mb-4">

                            <div className="flex items-center gap-3">

                                <div className="bg-red-100 p-3 rounded-full">
                                    <Trash2
                                        size={22}
                                        className="text-red-600"
                                    />
                                </div>

                                <h2
                                    id="delete-user-title"
                                    className="text-xl font-bold text-slate-900"
                                >
                                    Delete User
                                </h2>

                            </div>

                            <button
                                type="button"
                                disabled={deleteLoading}
                                onClick={closeDeleteModal}
                                aria-label="Close delete confirmation"
                                className="text-slate-500 hover:text-slate-700 disabled:opacity-50"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        {/* CONFIRMATION TEXT */}
                        <p
                            id="delete-user-description"
                            className="text-sm text-slate-600 mb-4"
                        >
                            Are you sure you want to permanently
                            delete this user?
                        </p>

                        {/* USER INFORMATION */}
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-4">

                            <p className="font-semibold text-slate-900">
                                {userToDelete.name}
                            </p>

                            <p className="text-sm text-slate-500 break-all">
                                {userToDelete.email}
                            </p>

                        </div>

                        {/* WARNING */}
                        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">

                            <p className="text-sm font-semibold text-red-700 mb-1">
                                Warning: This action cannot be undone.
                            </p>

                            <p className="text-sm text-red-700">
                                The user's account, training progress,
                                exam results, and certificates will
                                be permanently deleted.
                            </p>

                        </div>

                        {/* DELETE ERROR */}
                        {deleteError && (
                            <p
                                role="alert"
                                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3 mb-4"
                            >
                                {deleteError}
                            </p>
                        )}

                        {/* BUTTONS */}
                        <div className="flex justify-end gap-3">

                            <button
                                type="button"
                                disabled={deleteLoading}
                                onClick={closeDeleteModal}
                                className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={deleteLoading}
                                onClick={deleteUser}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
                            >
                                {deleteLoading
                                    ? "Deleting..."
                                    : "Delete Permanently"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
