
import { useState } from "react";

import "./admin-tailwind.css";

import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import UserManagement from "./pages/UserManagement";
import TrainingManagement from "./pages/TrainingManagement";
import ExamsManagement from "./pages/ExamsManagement";
import ReportsAnalytics from "./pages/ReportsAnalytics";
import CertificatesManagement from "./pages/CertificatesManagement";

export default function AdminApp({ user, token, onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  // Afficher la page sélectionnée
  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard token={token} />;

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
        return <Dashboard token={token} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 print:bg-white">

      {/* SIDEBAR */}
      <div className="h-full shrink-0 print:hidden">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
          user={user}
          onLogout={onLogout}
        />
      </div>

      {/* CONTENU PRINCIPAL */}
      <main
        className="
          flex-1
          min-w-0
          h-full
          overflow-y-auto
          p-3
          lg:p-4
          print:overflow-visible
          print:p-0
        "
      >
        {renderPage()}
      </main>

    </div>
  );
}
