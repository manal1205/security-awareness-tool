
import {
    LayoutDashboard,
    Users,
    BookOpen,
    ClipboardCheck,
    BarChart3,
    Award,
    ShieldCheck,
} from "lucide-react";

const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "User Management", icon: Users },
    { name: "Training Management", icon: BookOpen },
    { name: "Exams Management", icon: ClipboardCheck },
    { name: "Reports & Analytics", icon: BarChart3 },
    { name: "Certificates Management", icon: Award },
];

function Sidebar({ activePage, onNavigate }) {
    return (
        <aside className="w-64 shrink-0 sticky top-0 h-screen overflow-y-auto bg-slate-950 text-white p-5">
            {/* Logo and title */}
            <div className="flex items-center gap-3 mb-10">
                <ShieldCheck
                    className="text-blue-400 shrink-0"
                    size={30}
                />

                <h1 className="text-xl font-bold">
                    Security Tool
                </h1>
            </div>

            {/* Navigation menu */}
            <nav className="space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.name}
                            type="button"
                            onClick={() => onNavigate(item.name)}
                            className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition ${activePage === item.name
                                ? "bg-blue-600 text-white"
                                : "text-gray-300 hover:bg-slate-800"
                                }`}
                        >
                            <Icon size={20} className="shrink-0" />

                            <span>{item.name}</span>
                        </button>
                    );
                })}
            </nav>
        </aside>
    );
}

export default Sidebar;
