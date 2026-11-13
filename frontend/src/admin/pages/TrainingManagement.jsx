
import { useCallback, useEffect, useState } from "react";
import {
    BookOpen,
    Plus,
    Pencil,
    Trash2,
    ChevronDown,
    ChevronUp,
    X,
    Eye,
    Layers,
} from "lucide-react";

const API_BASE = (
    import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

const levels = ["Beginner", "Intermediate", "Advanced"];

const levelColors = {
    Beginner: "bg-amber-100 text-amber-700",
    Intermediate: "bg-blue-100 text-blue-700",
    Advanced: "bg-green-100 text-green-700",
};

const emptyCourses = () => ({
    Beginner: [],
    Intermediate: [],
    Advanced: [],
});

function getToken() {
    for (const store of [localStorage, sessionStorage]) {
        for (const key of [
            "access_token",
            "token",
            "authToken",
            "adminToken",
            "admin_token",
        ]) {
            const value = store.getItem(key);
            if (value) return value;
        }
    }
    return "";
}

async function api(path, { method = "GET", body } = {}) {
    const token = getToken();

    const response = await fetch(`${API_BASE}${path}`, {
        method,
        headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(body !== undefined
                ? { "Content-Type": "application/json" }
                : {}),
        },
        ...(body !== undefined
            ? { body: JSON.stringify(body) }
            : {}),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const detail = data?.detail;
        const message =
            typeof detail === "string"
                ? detail
                : JSON.stringify(detail || data || "Request failed");

        throw new Error(`${response.status}: ${message}`);
    }

    return data;
}

function displayContent(raw) {
    if (!raw) return "";

    try {
        const parsed = JSON.parse(raw);

        if (typeof parsed === "string") return parsed;

        if (parsed && typeof parsed === "object") {
            return (
                [
                    parsed.objective,
                    ...(parsed.sections || []).map(
                        (s) => `${s.heading || ""}\n${s.body || ""}`
                    ),
                    parsed.caseTitle,
                    parsed.case,
                ]
                    .filter(Boolean)
                    .join("\n\n") || JSON.stringify(parsed, null, 2)
            );
        }
    } catch {
        // Plain text content
    }

    return raw;
}

const emptyForm = () => ({
    title: "",
    description: "",
    content: "",
    question: "",
    options: ["", "", ""],
    answer: 0,
    explanation: "",
});

export default function TrainingManagement() {
    const [courses, setCourses] = useState(emptyCourses);
    const [activeLevel, setActiveLevel] = useState("Beginner");
    const [expandedCourse, setExpandedCourse] = useState(null);
    const [modal, setModal] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [viewChapter, setViewChapter] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Inactive modules and lessons remain hidden.
    const showInactive = false;

    const loadCourses = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const modules = await api(
                "/admin/training/modules?include_inactive=true"
            );

            const grouped = emptyCourses();

            for (const module of modules) {
                const level =
                    module.level?.charAt(0).toUpperCase() +
                    module.level?.slice(1);

                if (!grouped[level]) continue;

                grouped[level].push({
                    ...module,
                    chapters: (module.lessons || []).map((lesson) => ({
                        ...lesson,
                    })),
                });
            }

            setCourses(grouped);
        } catch (err) {
            setError(`Unable to load training: ${err.message}`);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadCourses();
    }, [loadCourses]);

    const visibleCourses = (level) =>
        courses[level].filter((m) => showInactive || m.is_active);

    const visibleChapters = (course) =>
        course.chapters.filter((c) => showInactive || c.is_active);

    const countChapters = (level) =>
        visibleCourses(level).reduce(
            (sum, m) => sum + visibleChapters(m).length,
            0
        );

    const openAddCourse = () => {
        setForm(emptyForm());
        setModal({
            type: "course",
            mode: "add",
            level: activeLevel,
        });
    };

    const openEditCourse = (course) => {
        setForm({
            ...emptyForm(),
            title: course.title,
            description: course.description || "",
        });

        setModal({
            type: "course",
            mode: "edit",
            courseId: course.id,
        });
    };

    const openAddChapter = (courseId) => {
        setForm(emptyForm());

        setModal({
            type: "chapter",
            mode: "add",
            courseId,
        });
    };

    const openEditChapter = (courseId, chapter) => {
        setForm({
            title: chapter.title,
            description: "",
            content: chapter.content || "",
            question: chapter.question || "",
            options: [...(chapter.options || ["", "", ""])],
            answer: chapter.answer || 0,
            explanation: chapter.explanation || "",
        });

        setModal({
            type: "chapter",
            mode: "edit",
            courseId,
            chapterId: chapter.id,
        });
    };

    const saveItem = async (event) => {
        event.preventDefault();

        if (!modal || !form.title.trim() || saving) return;

        setSaving(true);
        setError("");
        setNotice("");

        try {
            if (modal.type === "course") {
                if (modal.mode === "add") {
                    const id = `module-${crypto.randomUUID()}`;

                    await api("/admin/training/modules", {
                        method: "POST",
                        body: {
                            id,
                            level: modal.level.toLowerCase(),
                            title: form.title.trim(),
                            description: form.description,
                        },
                    });
                } else {
                    await api(
                        `/admin/training/modules/${encodeURIComponent(
                            modal.courseId
                        )}`,
                        {
                            method: "PUT",
                            body: {
                                title: form.title.trim(),
                                description: form.description,
                            },
                        }
                    );
                }
            } else {
                const options = form.options.map((o) => o.trim());

                if (
                    options.length < 2 ||
                    options.length > 4 ||
                    options.some((o) => !o)
                ) {
                    throw new Error(
                        "Provide 2 to 4 nonempty answer options."
                    );
                }

                if (!form.question.trim()) {
                    throw new Error(
                        "A quiz question is required for each lesson."
                    );
                }

                if (
                    form.answer < 0 ||
                    form.answer >= options.length
                ) {
                    throw new Error("Select a valid correct answer.");
                }

                const body = {
                    title: form.title.trim(),
                    content: form.content,
                    question: form.question.trim(),
                    options,
                    answer: Number(form.answer),
                    explanation: form.explanation,
                };

                if (modal.mode === "add") {
                    await api("/admin/training/lessons", {
                        method: "POST",
                        body: {
                            ...body,
                            module_id: modal.courseId,
                        },
                    });
                } else {
                    await api(
                        `/admin/training/lessons/${encodeURIComponent(
                            modal.chapterId
                        )}`,
                        {
                            method: "PUT",
                            body,
                        }
                    );
                }
            }

            setModal(null);
            setNotice("Changes saved in the database.");
            await loadCourses();
        } catch (err) {
            setError(`Save failed: ${err.message}`);
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget || deleting) return;

        const { type, id } = deleteTarget;
        const noun = type === "course" ? "Module" : "Course";
        setDeleting(true);
        setError("");
        setNotice("");

        try {
            const path = type === "course" ? "modules" : "lessons";
            await api(
                `/admin/training/${path}/${encodeURIComponent(id)}`,
                { method: "DELETE" }
            );

            setDeleteTarget(null);
            setNotice(`${noun} deleted from the active training list.`);

            if (type === "course" && expandedCourse === id) {
                setExpandedCourse(null);
            }

            await loadCourses();
        } catch (err) {
            setError(`Delete failed: ${err.message}`);
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="w-full min-w-0 space-y-5">

            {/* HEADER */}
            <div className="flex flex-wrap justify-between items-center gap-3">
                <h1 className="text-3xl font-bold text-slate-900">
                    Training Management
                </h1>

                <button
                    type="button"
                    onClick={openAddCourse}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                    <Plus size={18} />
                    Add Module
                </button>
            </div>

            {/* MESSAGES */}
            {error && (
                <div
                    role="alert"
                    className="rounded-lg bg-red-50 border border-red-200 text-red-700 p-3 text-sm"
                >
                    {error}
                </div>
            )}

            {notice && (
                <div
                    role="status"
                    className="rounded-lg bg-green-50 border border-green-200 text-green-700 p-3 text-sm"
                >
                    {notice}
                </div>
            )}

            {loading && (
                <p className="text-sm text-slate-500">
                    Loading training from database...
                </p>
            )}

            {/* LEVEL CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {levels.map((level) => (
                    <button
                        key={level}
                        type="button"
                        onClick={() => {
                            setActiveLevel(level);
                            setExpandedCourse(null);
                        }}
                        className={`bg-white border-2 rounded-xl p-5 text-left shadow-sm transition ${activeLevel === level
                            ? "border-blue-600"
                            : "border-slate-200 hover:border-blue-300"
                            }`}
                    >
                        <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${levelColors[level]}`}
                        >
                            {level}
                        </span>

                        <div className="flex items-center justify-between mt-5">
                            <div>
                                <p className="text-2xl font-bold text-slate-900">
                                    {visibleCourses(level).length}
                                </p>

                                <p className="text-sm text-slate-500">
                                    Modules
                                </p>

                                <p className="text-xs text-slate-400 mt-1">
                                    {countChapters(level)} Courses
                                </p>
                            </div>

                            <BookOpen
                                size={28}
                                className="text-blue-500"
                            />
                        </div>
                    </button>
                ))}
            </div>

            {/* MODULE LIST */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 lg:p-5">

                <div className="mb-5">
                    <h2 className="text-lg font-bold text-slate-900">
                        {activeLevel} Training Modules
                    </h2>

                    <p className="text-sm text-slate-500 mt-1">
                        {visibleCourses(activeLevel).length} modules
                        {" • "}
                        {countChapters(activeLevel)} courses
                    </p>
                </div>

                <div className="space-y-3">
                    {visibleCourses(activeLevel).map((course) => (
                        <div
                            key={course.id}
                            className={`border rounded-xl overflow-hidden ${course.is_active
                                ? "border-slate-200"
                                : "border-amber-300 opacity-75"
                                }`}
                        >
                            {/* MODULE ROW */}
                            <div className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setExpandedCourse(
                                            expandedCourse === course.id
                                                ? null
                                                : course.id
                                        )
                                    }
                                    className="flex-1 flex items-center gap-3 text-left min-w-0"
                                >
                                    <BookOpen
                                        size={22}
                                        className="text-blue-600 shrink-0"
                                    />

                                    <div className="min-w-0">
                                        <h3 className="font-semibold text-slate-900 break-words">
                                            {course.title}
                                        </h3>

                                        <p className="text-xs text-slate-500 mt-1">
                                            {visibleChapters(course).length} courses
                                        </p>
                                    </div>
                                </button>

                                <div className="flex items-center gap-3 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => openEditCourse(course)}
                                        title="Edit module"
                                        className="text-blue-600"
                                    >
                                        <Pencil size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDeleteTarget({ type: "course", id: course.id, title: course.title, subtitle: `${activeLevel} · ${visibleChapters(course).length} courses` })
                                        }
                                        title="Delete module"
                                        className="text-red-500"
                                    >
                                        <Trash2 size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedCourse(
                                                expandedCourse === course.id
                                                    ? null
                                                    : course.id
                                            )
                                        }
                                        aria-label={`Toggle ${course.title}`}
                                    >
                                        {expandedCourse === course.id ? (
                                            <ChevronUp size={20} />
                                        ) : (
                                            <ChevronDown size={20} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* COURSE LIST */}
                            {expandedCourse === course.id && (
                                <div className="border-t border-slate-200 p-4 bg-slate-50 space-y-3">

                                    {visibleChapters(course).map((chapter) => (
                                        <div
                                            key={chapter.id}
                                            className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3"
                                        >
                                            <div className="flex items-center gap-3 min-w-0">
                                                <Layers
                                                    size={18}
                                                    className="text-slate-400 shrink-0"
                                                />

                                                <div className="min-w-0">
                                                    <p className="font-medium text-sm text-slate-900 break-words">
                                                        {chapter.title}
                                                    </p>

                                                    <p className="text-xs text-slate-500 mt-1">
                                                        Course {chapter.position + 1}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setViewChapter(chapter)
                                                    }
                                                    title="View course"
                                                    className="text-indigo-600"
                                                >
                                                    <Eye size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditChapter(
                                                            course.id,
                                                            chapter
                                                        )
                                                    }
                                                    title="Edit course"
                                                    className="text-blue-600"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDeleteTarget({ type: "chapter", id: chapter.id, title: chapter.title, subtitle: `${course.title} · Course ${chapter.position + 1}` })
                                                    }
                                                    title="Delete course"
                                                    className="text-red-500"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            openAddChapter(course.id)
                                        }
                                        className="flex items-center gap-2 text-blue-600 font-medium text-sm"
                                    >
                                        <Plus size={17} />
                                        Add Course
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {!loading &&
                        visibleCourses(activeLevel).length === 0 && (
                            <p className="text-center text-slate-500 py-10">
                                No modules available.
                            </p>
                        )}
                </div>
            </div>

            {/* DELETE CONFIRMATION MODAL */}
            {deleteTarget && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-title"
                        aria-describedby="delete-description"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >
                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-red-50 p-3 text-red-600">
                                <Trash2 size={22} />
                            </div>
                            <div>
                                <h2 id="delete-title" className="text-xl font-bold text-slate-900">
                                    Delete {deleteTarget.type === "course" ? "Module" : "Course"}?
                                </h2>
                                <p id="delete-description" className="mt-2 text-sm leading-6 text-slate-600">
                                    Are you sure you want to delete this {deleteTarget.type === "course" ? "module" : "course"}?
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <p className="font-semibold text-slate-900 break-words">{deleteTarget.title}</p>
                            <p className="mt-1 text-sm text-slate-500">{deleteTarget.subtitle}</p>
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() => setDeleteTarget(null)}
                                className="rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={deleting}
                                onClick={confirmDelete}
                                className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                <Trash2 size={17} />
                                {deleting ? "Deleting..." : `Delete ${deleteTarget.type === "course" ? "Module" : "Course"}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ADD / EDIT MODAL */}
            {modal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div
                        className="bg-white rounded-xl shadow-xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Manage Training Content"
                    >
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                {modal.mode === "add" ? "Add" : "Edit"}{" "}
                                {modal.type === "course"
                                    ? "Module"
                                    : "Course"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setModal(null)}
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form
                            onSubmit={saveItem}
                            className="space-y-4"
                        >
                            <label className="block text-sm font-medium">
                                Title
                                <input
                                    required
                                    maxLength={200}
                                    value={form.title}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            title: e.target.value,
                                        })
                                    }
                                    className="w-full border rounded-lg p-3 mt-1"
                                />
                            </label>

                            {modal.type === "course" ? (
                                <label className="block text-sm font-medium">
                                    Description
                                    <textarea
                                        rows={3}
                                        value={form.description}
                                        onChange={(e) =>
                                            setForm({
                                                ...form,
                                                description: e.target.value,
                                            })
                                        }
                                        className="w-full border rounded-lg p-3 mt-1"
                                    />
                                </label>
                            ) : (
                                <>
                                    <label className="block text-sm font-medium">
                                        Course Content
                                        <textarea
                                            rows={5}
                                            value={form.content}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    content: e.target.value,
                                                })
                                            }
                                            className="w-full border rounded-lg p-3 mt-1"
                                        />
                                    </label>

                                    <label className="block text-sm font-medium">
                                        Quiz Question
                                        <input
                                            required
                                            value={form.question}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    question: e.target.value,
                                                })
                                            }
                                            className="w-full border rounded-lg p-3 mt-1"
                                        />
                                    </label>

                                    <div>
                                        <p className="text-sm font-medium mb-2">
                                            Answer options (2–4)
                                        </p>

                                        {form.options.map((option, i) => (
                                            <div
                                                key={i}
                                                className="flex gap-2 items-center mb-2"
                                            >
                                                <input
                                                    required
                                                    value={option}
                                                    onChange={(e) =>
                                                        setForm((f) => ({
                                                            ...f,
                                                            options: f.options.map(
                                                                (o, j) =>
                                                                    j === i
                                                                        ? e.target.value
                                                                        : o
                                                            ),
                                                        }))
                                                    }
                                                    placeholder={`Option ${i + 1}`}
                                                    className="flex-1 min-w-0 border rounded-lg p-2"
                                                />

                                                <label className="text-xs whitespace-nowrap">
                                                    <input
                                                        type="radio"
                                                        name="correct"
                                                        checked={form.answer === i}
                                                        onChange={() =>
                                                            setForm({
                                                                ...form,
                                                                answer: i,
                                                            })
                                                        }
                                                    />{" "}
                                                    Correct
                                                </label>

                                                {form.options.length > 2 && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setForm((f) => ({
                                                                ...f,
                                                                options: f.options.filter(
                                                                    (_, j) => j !== i
                                                                ),
                                                                answer:
                                                                    f.answer === i
                                                                        ? 0
                                                                        : f.answer > i
                                                                            ? f.answer - 1
                                                                            : f.answer,
                                                            }))
                                                        }
                                                        title="Remove option"
                                                    >
                                                        <X size={16} />
                                                    </button>
                                                )}
                                            </div>
                                        ))}

                                        {form.options.length < 4 && (
                                            <button
                                                type="button"
                                                className="text-sm text-blue-600"
                                                onClick={() =>
                                                    setForm({
                                                        ...form,
                                                        options: [
                                                            ...form.options,
                                                            "",
                                                        ],
                                                    })
                                                }
                                            >
                                                + Add option
                                            </button>
                                        )}
                                    </div>

                                    <label className="block text-sm font-medium">
                                        Answer Explanation
                                        <textarea
                                            rows={3}
                                            value={form.explanation}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    explanation: e.target.value,
                                                })
                                            }
                                            className="w-full border rounded-lg p-3 mt-1"
                                        />
                                    </label>
                                </>
                            )}

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModal(null)}
                                    className="px-4 py-2 border rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    disabled={saving}
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : modal.mode === "add"
                                            ? "Add"
                                            : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* COURSE DETAILS MODAL */}
            {viewChapter && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div
                        className="bg-white rounded-xl shadow-xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Course Details"
                    >
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                Course Details
                            </h2>

                            <button
                                type="button"
                                onClick={() =>
                                    setViewChapter(null)
                                }
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <h3 className="font-semibold text-lg text-slate-900">
                            {viewChapter.title}
                        </h3>

                        <p className="text-sm text-slate-600 mt-4 whitespace-pre-wrap break-words">
                            {displayContent(viewChapter.content) ||
                                "Content not added yet."}
                        </p>

                        {viewChapter.question && (
                            <div className="mt-4 border-t pt-4">
                                <p className="font-semibold text-sm">
                                    Question: {viewChapter.question}
                                </p>

                                {(viewChapter.options || []).map(
                                    (o, i) => (
                                        <p
                                            key={i}
                                            className={`text-sm mt-2 ${viewChapter.answer === i
                                                ? "text-green-700 font-semibold"
                                                : "text-slate-600"
                                                }`}
                                        >
                                            {i + 1}. {o}
                                        </p>
                                    )
                                )}

                                {viewChapter.explanation && (
                                    <p className="text-sm text-slate-600 mt-3">
                                        Explanation:{" "}
                                        {viewChapter.explanation}
                                    </p>
                                )}
                            </div>
                        )}

                        <div className="flex justify-end mt-6">
                            <button
                                type="button"
                                onClick={() =>
                                    setViewChapter(null)
                                }
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
