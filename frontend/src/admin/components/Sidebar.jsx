
import { useState } from "react";

import {
    LayoutDashboard,
    Users,
    BookOpen,
    ClipboardCheck,
    BarChart3,
    Award,
    ShieldCheck,
    PanelLeftClose,
    PanelLeftOpen,
    LogOut,
    UserRound,
} from "lucide-react";

const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "User Management", icon: Users },
    { name: "Training Management", icon: BookOpen },
    { name: "Exams Management", icon: ClipboardCheck },
    { name: "Reports & Analytics", icon: BarChart3 },
    { name: "Certificates Management", icon: Award },
];

export default function Sidebar({
    activePage,
    onNavigate,
    user,
    onLogout,
}) {
    const [expanded, setExpanded] = useState(true);

    const displayName = user?.full_name || "Administrator";

    const initials = displayName
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "")
        .join("");

    return (
        <aside
            className={`
        h-full
        flex
        flex-col
        bg-slate-950
        text-white
        transition-[width]
        duration-300
        overflow-hidden
        ${expanded ? "w-64" : "w-20"}
      `}
        >
            {/* LOGO ET BOUTON DU MENU */}
            <div
                className={`
          flex items-center
          h-20
          px-4
          shrink-0
          ${expanded ? "justify-between" : "justify-center"}
        `}
            >
                {expanded && (
                    <div className="flex items-center gap-3 min-w-0">
                        <ShieldCheck
                            size={29}
                            className="text-blue-400 shrink-0"
                        />

                        <h1 className="text-lg font-bold truncate">
                            Security Tool
                        </h1>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => setExpanded((previous) => !previous)}
                    className="p-2 rounded-lg text-blue-400 hover:bg-slate-800 transition"
                    title={expanded ? "Collapse sidebar" : "Expand sidebar"}
                    aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
                    aria-expanded={expanded}
                >
                    {expanded ? (
                        <PanelLeftClose size={23} />
                    ) : (
                        <PanelLeftOpen size={23} />
                    )}
                </button>
            </div>

            {/* NAVIGATION */}
            <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const selected = activePage === item.name;

                    return (
                        <button
                            key={item.name}
                            type="button"
                            title={!expanded ? item.name : undefined}
                            aria-label={item.name}
                            aria-current={selected ? "page" : undefined}
                            onClick={() => onNavigate(item.name)}
                            className={`
                w-full flex items-center
                rounded-xl
                transition-colors duration-200
                min-h-12
                ${expanded
                                    ? "gap-3 px-3 py-3 text-left"
                                    : "justify-center p-3"
                                }
                ${selected
                                    ? "bg-blue-600 text-white"
                                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                }
              `}
                        >
                            <Icon size={21} className="shrink-0" />

                            {expanded && (
                                <span className="text-sm font-medium">
                                    {item.name}
                                </span>
                            )}
                        </button>
                    );
                })}
            </nav>

            {/* PROFIL ET DÉCONNEXION */}
            <div className="shrink-0 border-t border-slate-800 p-3">
                <div
                    className={`
            flex items-center
            mb-3
            ${expanded ? "gap-3 px-2" : "justify-center"}
          `}
                >
                    <div
                        className="
              w-10 h-10
              shrink-0
              flex items-center justify-center
              rounded-full
              bg-blue-600
              font-bold text-sm
            "
                    >
                        {initials || <UserRound size={20} />}
                    </div>

                    {expanded && (
                        <div className="min-w-0">
                            <p className="font-semibold text-sm truncate">
                                {displayName}
                            </p>

                            <p className="text-xs text-slate-400">
                                Administrator
                            </p>
                        </div>
                    )}
                </div>

                <button
                    type="button"
                    onClick={onLogout}
                    title="Logout"
                    aria-label="Logout"
                    className={`
            w-full flex items-center
            rounded-xl
            text-slate-300
            hover:bg-slate-800
            hover:text-white
            transition-colors
            min-h-11
            ${expanded
                            ? "gap-3 px-3 py-2"
                            : "justify-center p-2"
                        }
          `}
                >
                    <LogOut size={20} className="shrink-0" />

                    {expanded && (
                        <span className="text-sm font-medium">
                            Logout
                        </span>
                    )}
                </button>
            </div>
        </aside>
    );
}
