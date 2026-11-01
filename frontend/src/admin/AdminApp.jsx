
import { useState } from "react";

import "./admin-tailwind.css";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import UserManagement from "./pages/UserManagement";
import TrainingManagement from "./pages/TrainingManagement";
import ExamsManagement from "./pages/ExamsManagement";
import ReportsAnalytics from "./pages/ReportsAnalytics";
import CertificatesManagement from "./pages/CertificatesManagement";

export default function AdminApp({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "User Management":
        return <UserManagement />;

      case "Training Management":
        return <TrainingManagement />;

      case "Exams Management":
        return <ExamsManagement />;

      case "Reports & Analytics":
        return <ReportsAnalytics />;

      case "Certificates Management":
        return <CertificatesManagement />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 print:bg-white">
      <div className="print:hidden">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />
      </div>

      <main className="flex-1 min-w-0 p-4 lg:p-5 print:p-0">
        <div className="flex items-center justify-between gap-3 mb-5 print:hidden">
          <div>
            <p className="text-sm text-slate-500">
              Administration
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              Welcome, {user?.full_name || "Administrator"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Logout
          </button>
        </div>

        {renderPage()}
      </main>
    </div>
  );
}
