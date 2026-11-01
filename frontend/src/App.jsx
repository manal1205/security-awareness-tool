
import { useState } from "react";

import Sidebar from "./admin/components/Sidebar";

import Dashboard from "./admin/pages/Dashboard";
import UserManagement from "./admin/pages/UserManagement";
import TrainingManagement from "./admin/pages/TrainingManagement";
import ExamsManagement from "./admin/pages/ExamsManagement";
import ReportsAnalytics from "./admin/pages/ReportsAnalytics";
import CertificatesManagement from "./admin/pages/CertificatesManagement";

function App() {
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
        return (
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {activePage}
            </h1>

            <p className="text-slate-500 mt-2">
              This page will be developed soon.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100 print:bg-white">

      {/* Sidebar de l'administrateur */}
      <div className="print:hidden">
        <Sidebar
          activePage={activePage}
          onNavigate={setActivePage}
        />
      </div>

      {/* Contenu principal */}
      <main className="flex-1 min-w-0 p-4 lg:p-5 print:p-0">
        {renderPage()}
      </main>

    </div>
  );
}

export default App;

