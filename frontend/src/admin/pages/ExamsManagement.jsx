
import { useEffect, useState } from "react";
import {
    ClipboardCheck,
    Plus,
    Pencil,
    Trash2,
    X,
    Search,
    CheckCircle2,
    XCircle,
    HelpCircle,
    Users,
} from "lucide-react";

const levels = ["Beginner", "Intermediate", "Advanced"];

const levelColors = {
    Beginner: "bg-amber-100 text-amber-700",
    Intermediate: "bg-blue-100 text-blue-700",
    Advanced: "bg-green-100 text-green-700",
};

const API_BASE = "http://127.0.0.1:8000";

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

async function adminRequest(path, options = {}) {
    const token = getAdminToken();

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...(token
                ? { Authorization: `Bearer ${token}` }
                : {}),
            ...options.headers,
        },
    });

    if (!response.ok) {
        let detail = "";

        try {
            const body = await response.json();
            detail =
                typeof body.detail === "string"
                    ? body.detail
                    : "";
        } catch {
            // The server may not return JSON.
        }

        throw new Error(
            response.status === 401
                ? "Session expirée ou token Admin introuvable. Reconnectez-vous."
                : response.status === 403
                    ? "Accès administrateur requis."
                    : detail || `Erreur HTTP ${response.status}`
        );
    }

    return response.json();
}

const emptyForm = {
    category: "Cybersecurity",
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    explanation: "",
};

const toDisplayQuestion = (q) => ({
    ...q,
    level:
        q.level.charAt(0).toUpperCase() +
        q.level.slice(1),
    correctAnswer: q.answer,
});

export default function ExamsManagement() {
    const [activeLevel, setActiveLevel] =
        useState("Beginner");

    const [activeTab, setActiveTab] =
        useState("questions");

    const [questions, setQuestions] = useState([]);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(emptyForm);

    // Modern delete confirmation
    const [questionToDelete, setQuestionToDelete] =
        useState(null);

    const [deleting, setDeleting] = useState(false);

    // LOAD QUESTIONS AND RESULTS
    useEffect(() => {
        let mounted = true;

        async function loadData() {
            setLoading(true);
            setError("");

            try {
                const [questionData, resultData] =
                    await Promise.all([
                        adminRequest("/admin/exams/questions"),
                        adminRequest("/admin/exams/results"),
                    ]);

                if (mounted) {
                    setQuestions(
                        questionData.map(toDisplayQuestion)
                    );

                    setResults(
                        resultData.map((r) => ({
                            ...r,
                            name: r.userName,
                            level:
                                r.level.charAt(0).toUpperCase() +
                                r.level.slice(1),
                            date: new Date(
                                r.submittedAt
                            ).toLocaleString(),
                        }))
                    );
                }
            } catch (err) {
                if (mounted) setError(err.message);
            } finally {
                if (mounted) setLoading(false);
            }
        }

        loadData();

        return () => {
            mounted = false;
        };
    }, []);

    // FILTER QUESTIONS
    const filteredQuestions = questions.filter(
        (item) =>
            item.is_active &&
            item.level === activeLevel &&
            item.question
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    // FILTER RESULTS
    const filteredResults = results.filter(
        (item) =>
            item.level === activeLevel &&
            `${item.name} ${item.email}`
                .toLowerCase()
                .includes(search.toLowerCase())
    );

    const countQuestions = (level) =>
        questions.filter(
            (question) =>
                question.level === level &&
                question.is_active
        ).length;

    // ADD QUESTION
    const openAdd = () => {
        setEditingId(null);

        setForm({
            ...emptyForm,
            options: ["", "", "", ""],
        });

        setShowModal(true);
    };

    // EDIT QUESTION
    const openEdit = (item) => {
        setEditingId(item.id);

        setForm({
            category:
                item.category || "Cybersecurity",
            question: item.question,
            options: [...item.options],
            correctAnswer: item.correctAnswer,
            explanation: item.explanation || "",
        });

        setShowModal(true);
    };

    // SAVE QUESTION
    const saveQuestion = async (event) => {
        event.preventDefault();

        const question = form.question.trim();

        const options = form.options.map(
            (option) => option.trim()
        );

        if (
            !question ||
            options.some((option) => !option) ||
            !form.category.trim()
        ) {
            alert(
                "Please complete the category, question and all four answers."
            );
            return;
        }

        const payload = {
            level: activeLevel.toLowerCase(),
            category: form.category.trim(),
            question,
            options,
            answer: form.correctAnswer,
            explanation: form.explanation.trim(),
        };

        setSaving(true);

        try {
            const updated = await adminRequest(
                editingId !== null
                    ? `/admin/exams/questions/${encodeURIComponent(
                        editingId
                    )}`
                    : "/admin/exams/questions",
                {
                    method:
                        editingId !== null ? "PUT" : "POST",
                    body: JSON.stringify(payload),
                }
            );

            const display = toDisplayQuestion(updated);

            setQuestions((previous) =>
                editingId !== null
                    ? previous.map((q) =>
                        q.id === editingId ? display : q
                    )
                    : [...previous, display]
            );

            setShowModal(false);
            setError("");
        } catch (err) {
            alert(err.message);
        } finally {
            setSaving(false);
        }
    };

    // DELETE QUESTION
    const deleteQuestion = async () => {
        if (questionToDelete === null || deleting) {
            return;
        }

        const id = questionToDelete;

        setDeleting(true);

        try {
            await adminRequest(
                `/admin/exams/questions/${encodeURIComponent(
                    id
                )}`,
                {
                    method: "DELETE",
                }
            );

            setQuestions((previous) =>
                previous.map((q) =>
                    q.id === id
                        ? { ...q, is_active: false }
                        : q
                )
            );

            setError("");
            setQuestionToDelete(null);
        } catch (err) {
            setError(err.message);
            setQuestionToDelete(null);
        } finally {
            setDeleting(false);
        }
    };

    const updateOption = (index, value) => {
        setForm((previous) => ({
            ...previous,
            options: previous.options.map(
                (option, i) =>
                    i === index ? value : option
            ),
        }));
    };

    return (
        <div className="w-full min-w-0 space-y-5">

            {/* HEADER */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900">
                    Exams Management
                </h1>
            </div>

            {/* ERROR */}
            {error && (
                <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {loading && (
                <p className="text-sm text-slate-500">
                    Loading exam data...
                </p>
            )}

            {/* EXAM LEVEL CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {levels.map((level) => (
                    <button
                        key={level}
                        type="button"
                        onClick={() => {
                            setActiveLevel(level);
                            setSearch("");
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
                                    {countQuestions(level)}
                                </p>

                                <p className="text-sm text-slate-500">
                                    Questions
                                </p>

                                <p className="text-xs text-slate-400 mt-1">
                                    Level Exam
                                </p>
                            </div>

                            <ClipboardCheck
                                size={28}
                                className="text-blue-500"
                            />
                        </div>
                    </button>
                ))}
            </div>

            {/* MAIN CONTENT */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 lg:p-5">

                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {activeLevel} Exam
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            Manage questions and view exam results
                        </p>
                    </div>

                    {activeTab === "questions" && (
                        <button
                            type="button"
                            onClick={openAdd}
                            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                        >
                            <Plus size={18} />
                            Add Question
                        </button>
                    )}
                </div>

                {/* TABS */}
                <div className="flex gap-6 border-b border-slate-200 mb-5">

                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab("questions");
                            setSearch("");
                        }}
                        className={`pb-3 text-sm font-semibold border-b-2 ${activeTab === "questions"
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-slate-500"
                            }`}
                    >
                        Question Bank
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setActiveTab("results");
                            setSearch("");
                        }}
                        className={`pb-3 text-sm font-semibold border-b-2 ${activeTab === "results"
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-slate-500"
                            }`}
                    >
                        Exam Results
                    </button>
                </div>

                {/* SEARCH */}
                <div className="flex justify-end mb-5">
                    <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2 w-full sm:w-72">

                        <Search
                            size={18}
                            className="text-slate-400"
                        />

                        <input
                            type="text"
                            placeholder={
                                activeTab === "questions"
                                    ? "Search questions..."
                                    : "Search users..."
                            }
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            className="outline-none text-sm bg-transparent w-full"
                        />
                    </div>
                </div>

                {/* QUESTION BANK */}
                {activeTab === "questions" && (
                    <div className="space-y-3">

                        {filteredQuestions.map((item, index) => (
                            <div
                                key={item.id}
                                className="border border-slate-200 rounded-xl p-4"
                            >

                                <div className="flex justify-between items-start gap-3">

                                    <div className="flex items-start gap-3 min-w-0">

                                        <HelpCircle
                                            size={21}
                                            className="text-blue-600 shrink-0 mt-1"
                                        />

                                        <div className="min-w-0">

                                            <h3 className="font-semibold text-slate-900 break-words">
                                                Question {index + 1}:{" "}
                                                {item.question}
                                            </h3>

                                            <p className="text-xs text-slate-500 mt-1">
                                                Multiple Choice Question
                                            </p>

                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 shrink-0">

                                        {/* EDIT */}
                                        <button
                                            type="button"
                                            onClick={() => openEdit(item)}
                                            title="Edit question"
                                            aria-label="Edit question"
                                            className="text-blue-600"
                                        >
                                            <Pencil size={18} />
                                        </button>

                                        {/* DELETE */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setQuestionToDelete(item.id)
                                            }
                                            title="Delete question"
                                            aria-label="Delete question"
                                            className="text-red-500"
                                        >
                                            <Trash2 size={18} />
                                        </button>

                                    </div>
                                </div>

                                {/* ANSWER OPTIONS */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-4">

                                    {item.options.map(
                                        (option, optionIndex) => (
                                            <div
                                                key={optionIndex}
                                                className={`flex items-start gap-2 p-3 rounded-lg text-sm border ${optionIndex === item.correctAnswer
                                                        ? "bg-green-50 border-green-200 text-green-800"
                                                        : "bg-slate-50 border-slate-200 text-slate-600"
                                                    }`}
                                            >

                                                {optionIndex === item.correctAnswer ? (
                                                    <CheckCircle2
                                                        size={17}
                                                        className="text-green-600 shrink-0"
                                                    />
                                                ) : (
                                                    <span className="w-[17px] shrink-0 text-center">
                                                        {String.fromCharCode(
                                                            65 + optionIndex
                                                        )}
                                                    </span>
                                                )}

                                                <span className="break-words">
                                                    {option}
                                                </span>

                                            </div>
                                        )
                                    )}

                                </div>

                                <p className="text-xs text-green-700 mt-3 font-medium">
                                    Correct Answer:{" "}
                                    {String.fromCharCode(
                                        65 + item.correctAnswer
                                    )}
                                </p>

                            </div>
                        ))}

                        {filteredQuestions.length === 0 && (
                            <div className="text-center py-12">

                                <HelpCircle
                                    size={36}
                                    className="mx-auto text-slate-300 mb-3"
                                />

                                <p className="text-slate-500">
                                    No questions found.
                                </p>

                            </div>
                        )}

                    </div>
                )}

                {/* EXAM RESULTS */}
                {activeTab === "results" && (
                    <div className="space-y-4">

                        {/* RESULT STATISTICS */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

                            <div className="bg-slate-50 rounded-lg p-4">
                                <div className="flex items-center gap-2 text-slate-500">
                                    <Users size={18} />
                                    <span className="text-sm">
                                        Attempts
                                    </span>
                                </div>

                                <p className="text-2xl font-bold mt-2">
                                    {filteredResults.length}
                                </p>
                            </div>

                            <div className="bg-green-50 rounded-lg p-4">
                                <div className="flex items-center gap-2 text-green-700">
                                    <CheckCircle2 size={18} />
                                    <span className="text-sm">
                                        Passed
                                    </span>
                                </div>

                                <p className="text-2xl font-bold mt-2 text-green-700">
                                    {
                                        filteredResults.filter(
                                            (r) => r.passed
                                        ).length
                                    }
                                </p>
                            </div>

                            <div className="bg-red-50 rounded-lg p-4">
                                <div className="flex items-center gap-2 text-red-600">
                                    <XCircle size={18} />
                                    <span className="text-sm">
                                        Failed
                                    </span>
                                </div>

                                <p className="text-2xl font-bold mt-2 text-red-600">
                                    {
                                        filteredResults.filter(
                                            (r) => !r.passed
                                        ).length
                                    }
                                </p>
                            </div>

                        </div>

                        {/* RESULTS TABLE */}
                        <div className="overflow-x-auto">

                            <table className="w-full text-sm text-left">

                                <thead className="bg-slate-50 text-slate-600">
                                    <tr>
                                        {[
                                            "User",
                                            "Email",
                                            "Score",
                                            "Result",
                                            "Date",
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

                                    {filteredResults.map((result) => (
                                        <tr
                                            key={result.id}
                                            className="border-t border-slate-100"
                                        >

                                            <td className="px-4 py-4 font-medium">
                                                {result.name}
                                            </td>

                                            <td className="px-4 py-4 text-slate-500">
                                                {result.email}
                                            </td>

                                            <td className="px-4 py-4 font-semibold">
                                                {result.score}%
                                            </td>

                                            <td className="px-4 py-4">
                                                <span
                                                    className={`px-3 py-1 rounded-full text-xs font-medium ${result.passed
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-600"
                                                        }`}
                                                >
                                                    {result.passed
                                                        ? "Passed"
                                                        : "Failed"}
                                                </span>
                                            </td>

                                            <td className="px-4 py-4 text-slate-500">
                                                {result.date}
                                            </td>

                                        </tr>
                                    ))}

                                    {filteredResults.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="text-center py-10 text-slate-500"
                                            >
                                                No exam results found.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>
                            </table>
                        </div>

                    </div>
                )}

            </div>

            {/* MODERN DELETE CONFIRMATION MODAL */}
            {questionToDelete !== null && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">

                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-question-title"
                        aria-describedby="delete-question-description"
                        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
                    >

                        <div className="flex items-start gap-4">

                            <div className="shrink-0 rounded-xl bg-red-50 p-3 text-red-600">
                                <Trash2 size={24} />
                            </div>

                            <div className="min-w-0">

                                <h2
                                    id="delete-question-title"
                                    className="text-xl font-bold text-slate-900"
                                >
                                    Delete Question?
                                </h2>

                                <p
                                    id="delete-question-description"
                                    className="mt-3 text-sm leading-6 text-slate-600"
                                >
                                    Are you sure you want to delete this question?
                                </p>

                            </div>
                        </div>

                        <div className="mt-7 flex flex-wrap justify-end gap-3">

                            <button
                                type="button"
                                disabled={deleting}
                                onClick={() =>
                                    setQuestionToDelete(null)
                                }
                                className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                disabled={deleting}
                                onClick={deleteQuestion}
                                className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                            >
                                <Trash2 size={17} />

                                {deleting
                                    ? "Deleting..."
                                    : "Delete Question"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

            {/* ADD / EDIT QUESTION MODAL */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">

                    <div
                        className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Manage Exam Question"
                    >

                        <div className="flex justify-between items-center mb-5">

                            <h2 className="text-xl font-bold text-slate-900">
                                {editingId !== null
                                    ? "Edit Question"
                                    : "Add Question"}
                            </h2>

                            <button
                                type="button"
                                onClick={() =>
                                    setShowModal(false)
                                }
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>

                        </div>

                        <form
                            onSubmit={saveQuestion}
                            className="space-y-4"
                        >

                            {/* QUESTION */}
                            <div>

                                <label
                                    htmlFor="exam-question"
                                    className="block text-sm font-medium mb-1"
                                >
                                    Question
                                </label>

                                <textarea
                                    id="exam-question"
                                    required
                                    rows={3}
                                    value={form.question}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            question: event.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
                                    placeholder="Enter the exam question"
                                />

                            </div>

                            {/* CATEGORY */}
                            <div>

                                <label
                                    htmlFor="exam-category"
                                    className="block text-sm font-medium mb-1"
                                >
                                    Category
                                </label>

                                <input
                                    id="exam-category"
                                    required
                                    value={form.category}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            category: event.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />

                            </div>

                            {/* ANSWER OPTIONS */}
                            {form.options.map((option, index) => (
                                <div key={index}>

                                    <label
                                        htmlFor={`answer-${index}`}
                                        className="block text-sm font-medium mb-1"
                                    >
                                        Answer{" "}
                                        {String.fromCharCode(65 + index)}
                                    </label>

                                    <input
                                        id={`answer-${index}`}
                                        required
                                        value={option}
                                        onChange={(event) =>
                                            updateOption(
                                                index,
                                                event.target.value
                                            )
                                        }
                                        className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
                                        placeholder={`Enter answer ${String.fromCharCode(
                                            65 + index
                                        )}`}
                                    />

                                </div>
                            ))}

                            {/* CORRECT ANSWER */}
                            <div>

                                <label
                                    htmlFor="correct-answer"
                                    className="block text-sm font-medium mb-1"
                                >
                                    Correct Answer
                                </label>

                                <select
                                    id="correct-answer"
                                    value={form.correctAnswer}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            correctAnswer: Number(
                                                event.target.value
                                            ),
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                >
                                    {["A", "B", "C", "D"].map(
                                        (letter, index) => (
                                            <option
                                                key={letter}
                                                value={index}
                                            >
                                                Answer {letter}
                                            </option>
                                        )
                                    )}
                                </select>

                            </div>

                            {/* EXPLANATION */}
                            <div>

                                <label
                                    htmlFor="exam-explanation"
                                    className="block text-sm font-medium mb-1"
                                >
                                    Explanation
                                </label>

                                <textarea
                                    id="exam-explanation"
                                    rows={2}
                                    value={form.explanation}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            explanation: event.target.value,
                                        })
                                    }
                                    className="w-full border border-slate-300 rounded-lg p-3"
                                />

                            </div>

                            {/* FORM BUTTONS */}
                            <div className="flex justify-end gap-3 pt-2">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowModal(false)
                                    }
                                    className="px-4 py-2 border rounded-lg"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId !== null
                                            ? "Save Changes"
                                            : "Add Question"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
}
