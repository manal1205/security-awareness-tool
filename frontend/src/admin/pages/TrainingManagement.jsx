
import { useState } from "react";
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

// Les six cours Beginner définis par ta collègue.
const beginnerCourses = [
    "Phishing Fundamentals",
    "Password & MFA Essentials",
    "Social Engineering Basics",
    "Malware Protection Basics",
    "Safe Browsing & Mobile Apps",
    "Privacy & Public Wi-Fi",
];

const levels = ["Beginner", "Intermediate", "Advanced"];

const levelColors = {
    Beginner: "bg-amber-100 text-amber-700",
    Intermediate: "bg-blue-100 text-blue-700",
    Advanced: "bg-green-100 text-green-700",
};

// Création des cours et des chapitres de démonstration.
const createCourse = (level, title, index) => ({
    id: `${level}-${index}`,
    title,
    chapters: Array.from({ length: 3 }, (_, i) => ({
        id: `${level}-${index}-chapter-${i}`,
        title: `Chapter ${i + 1}`,
        content: "",
    })),
});

const initialCourses = {
    Beginner: beginnerCourses.map((title, index) =>
        createCourse("Beginner", title, index)
    ),

    Intermediate: Array.from({ length: 6 }, (_, index) =>
        createCourse(
            "Intermediate",
            `Intermediate Course ${index + 1}`,
            index
        )
    ),

    Advanced: Array.from({ length: 6 }, (_, index) =>
        createCourse(
            "Advanced",
            `Advanced Course ${index + 1}`,
            index
        )
    ),
};

export default function TrainingManagement() {
    const [courses, setCourses] = useState(initialCourses);
    const [activeLevel, setActiveLevel] = useState("Beginner");
    const [expandedCourse, setExpandedCourse] = useState(null);

    const [modal, setModal] = useState(null);
    const [formTitle, setFormTitle] = useState("");
    const [formContent, setFormContent] = useState("");

    const [viewChapter, setViewChapter] = useState(null);

    const countChapters = (level) =>
        courses[level].reduce(
            (total, course) => total + course.chapters.length,
            0
        );

    // Ajouter un cours
    const openAddCourse = () => {
        setFormTitle("");
        setFormContent("");
        setModal({
            type: "course",
            mode: "add",
            level: activeLevel,
        });
    };

    // Modifier un cours
    const openEditCourse = (course) => {
        setFormTitle(course.title);
        setFormContent("");
        setModal({
            type: "course",
            mode: "edit",
            level: activeLevel,
            courseId: course.id,
        });
    };

    // Ajouter un chapitre
    const openAddChapter = (courseId) => {
        setFormTitle("");
        setFormContent("");
        setModal({
            type: "chapter",
            mode: "add",
            level: activeLevel,
            courseId,
        });
    };

    // Modifier un chapitre
    const openEditChapter = (courseId, chapter) => {
        setFormTitle(chapter.title);
        setFormContent(chapter.content);
        setModal({
            type: "chapter",
            mode: "edit",
            level: activeLevel,
            courseId,
            chapterId: chapter.id,
        });
    };

    // Enregistrer un cours ou un chapitre
    const saveItem = (event) => {
        event.preventDefault();

        const title = formTitle.trim();
        const content = formContent.trim();

        if (!title || !modal) return;

        const level = modal.level;

        if (modal.type === "course") {
            setCourses((previous) => ({
                ...previous,
                [level]:
                    modal.mode === "add"
                        ? [
                            ...previous[level],
                            {
                                id: crypto.randomUUID(),
                                title,
                                chapters: Array.from(
                                    { length: 3 },
                                    (_, index) => ({
                                        id: crypto.randomUUID(),
                                        title: `Chapter ${index + 1}`,
                                        content: "",
                                    })
                                ),
                            },
                        ]
                        : previous[level].map((course) =>
                            course.id === modal.courseId
                                ? { ...course, title }
                                : course
                        ),
            }));
        } else {
            setCourses((previous) => ({
                ...previous,
                [level]: previous[level].map((course) => {
                    if (course.id !== modal.courseId) {
                        return course;
                    }

                    if (modal.mode === "add") {
                        return {
                            ...course,
                            chapters: [
                                ...course.chapters,
                                {
                                    id: crypto.randomUUID(),
                                    title,
                                    content,
                                },
                            ],
                        };
                    }

                    return {
                        ...course,
                        chapters: course.chapters.map((chapter) =>
                            chapter.id === modal.chapterId
                                ? { ...chapter, title, content }
                                : chapter
                        ),
                    };
                }),
            }));
        }

        setModal(null);
    };

    // Supprimer un cours
    const deleteCourse = (courseId) => {
        if (
            !window.confirm(
                "Are you sure you want to delete this course and its chapters?"
            )
        ) {
            return;
        }

        setCourses((previous) => ({
            ...previous,
            [activeLevel]: previous[activeLevel].filter(
                (course) => course.id !== courseId
            ),
        }));

        if (expandedCourse === courseId) {
            setExpandedCourse(null);
        }
    };

    // Supprimer un chapitre
    const deleteChapter = (courseId, chapterId) => {
        if (
            !window.confirm(
                "Are you sure you want to delete this chapter?"
            )
        ) {
            return;
        }

        setCourses((previous) => ({
            ...previous,
            [activeLevel]: previous[activeLevel].map((course) =>
                course.id === courseId
                    ? {
                        ...course,
                        chapters: course.chapters.filter(
                            (chapter) => chapter.id !== chapterId
                        ),
                    }
                    : course
            ),
        }));
    };

    return (
        <div className="w-full min-w-0 space-y-5">

            {/* PAGE HEADER */}
            <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Training Management
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">
                        Manage cybersecurity courses and chapters
                    </p>
                </div>

                <button
                    onClick={openAddCourse}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                >
                    <Plus size={18} />
                    Add Course
                </button>
            </div>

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
                                    {courses[level].length}
                                </p>
                                <p className="text-sm text-slate-500">
                                    Courses
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    {countChapters(level)} Chapters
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

            {/* COURSES LIST */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4 lg:p-5">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            {activeLevel} Training Courses
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            {courses[activeLevel].length} courses •{" "}
                            {countChapters(activeLevel)} chapters
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    {courses[activeLevel].map((course) => (
                        <div
                            key={course.id}
                            className="border border-slate-200 rounded-xl overflow-hidden"
                        >
                            {/* COURSE HEADER */}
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
                                            {course.chapters.length} chapters
                                        </p>
                                    </div>
                                </button>

                                <div className="flex items-center gap-3 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => openEditCourse(course)}
                                        title="Edit course"
                                        aria-label={`Edit ${course.title}`}
                                        className="text-blue-600"
                                    >
                                        <Pencil size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => deleteCourse(course.id)}
                                        title="Delete course"
                                        aria-label={`Delete ${course.title}`}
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

                            {/* CHAPTERS */}
                            {expandedCourse === course.id && (
                                <div className="border-t border-slate-200 p-4 bg-slate-50 space-y-3">

                                    {course.chapters.map((chapter, index) => (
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
                                                        Chapter {index + 1}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setViewChapter(chapter)}
                                                    title="View chapter"
                                                    aria-label={`View ${chapter.title}`}
                                                    className="text-indigo-600"
                                                >
                                                    <Eye size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEditChapter(course.id, chapter)
                                                    }
                                                    title="Edit chapter"
                                                    aria-label={`Edit ${chapter.title}`}
                                                    className="text-blue-600"
                                                >
                                                    <Pencil size={18} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        deleteChapter(course.id, chapter.id)
                                                    }
                                                    title="Delete chapter"
                                                    aria-label={`Delete ${chapter.title}`}
                                                    className="text-red-500"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={() => openAddChapter(course.id)}
                                        className="flex items-center gap-2 text-blue-600 font-medium text-sm"
                                    >
                                        <Plus size={17} />
                                        Add Chapter
                                    </button>
                                </div>
                            )}
                        </div>
                    ))}

                    {courses[activeLevel].length === 0 && (
                        <p className="text-center text-slate-500 py-10">
                            No courses available.
                        </p>
                    )}
                </div>
            </div>

            {/* ADD / EDIT MODAL */}
            {modal && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div
                        className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Manage Training Content"
                    >
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                {modal.mode === "add" ? "Add" : "Edit"}{" "}
                                {modal.type === "course" ? "Course" : "Chapter"}
                            </h2>

                            <button
                                type="button"
                                onClick={() => setModal(null)}
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={saveItem} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="training-title"
                                    className="block text-sm font-medium mb-1"
                                >
                                    {modal.type === "course"
                                        ? "Course Title"
                                        : "Chapter Title"}
                                </label>

                                <input
                                    id="training-title"
                                    required
                                    value={formTitle}
                                    onChange={(e) =>
                                        setFormTitle(e.target.value)
                                    }
                                    className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
                                    placeholder="Enter title"
                                />
                            </div>

                            {modal.type === "chapter" && (
                                <div>
                                    <label
                                        htmlFor="training-content"
                                        className="block text-sm font-medium mb-1"
                                    >
                                        Chapter Content
                                    </label>

                                    <textarea
                                        id="training-content"
                                        value={formContent}
                                        onChange={(e) =>
                                            setFormContent(e.target.value)
                                        }
                                        rows={5}
                                        className="w-full border border-slate-300 rounded-lg p-3 outline-blue-500"
                                        placeholder="Enter chapter content"
                                    />
                                </div>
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
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                                >
                                    {modal.mode === "add" ? "Add" : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* VIEW CHAPTER MODAL */}
            {viewChapter && (
                <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
                    <div
                        className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Chapter Details"
                    >
                        <div className="flex justify-between items-center mb-5">
                            <h2 className="text-xl font-bold text-slate-900">
                                Chapter Details
                            </h2>

                            <button
                                type="button"
                                onClick={() => setViewChapter(null)}
                                aria-label="Close chapter"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <h3 className="font-semibold text-lg text-slate-900">
                            {viewChapter.title}
                        </h3>

                        <p className="text-sm text-slate-600 mt-4 whitespace-pre-wrap break-words">
                            {viewChapter.content || "Content not added yet."}
                        </p>

                        <div className="flex justify-end mt-6">
                            <button
                                type="button"
                                onClick={() => setViewChapter(null)}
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
