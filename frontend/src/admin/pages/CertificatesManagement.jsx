
import { useState } from "react";
import {
    Award,
    Search,
    Eye,
    Download,
    ShieldCheck,
    X,
    CheckCircle2,
    FileText,
} from "lucide-react";

// Données fictives en attendant le backend
const certificatesData = [
    {
        id: "CERT-2026-001",
        name: "User 001",
        email: "user001@example.com",
        level: "Beginner",
        issueDate: "2026-10-20",
        status: "Issued",
    },
    {
        id: "CERT-2026-002",
        name: "User 003",
        email: "user003@example.com",
        level: "Advanced",
        issueDate: "2026-10-22",
        status: "Issued",
    },
    {
        id: "CERT-2026-003",
        name: "User 006",
        email: "user006@example.com",
        level: "Intermediate",
        issueDate: "2026-10-25",
        status: "Issued",
    },
];

export default function CertificatesManagement() {
    const [search, setSearch] = useState("");
    const [levelFilter, setLevelFilter] = useState("All");
    const [selectedCertificate, setSelectedCertificate] =
        useState(null);

    // Recherche et filtrage
    const filteredCertificates = certificatesData.filter((cert) => {
        const query = search.toLowerCase();

        const matchesSearch =
            cert.name.toLowerCase().includes(query) ||
            cert.email.toLowerCase().includes(query) ||
            cert.id.toLowerCase().includes(query);

        const matchesLevel =
            levelFilter === "All" || cert.level === levelFilter;

        return matchesSearch && matchesLevel;
    });

    const countLevel = (level) =>
        certificatesData.filter((cert) => cert.level === level)
            .length;

    // Cartes statistiques
    const stats = [
        {
            title: "Total Certificates",
            value: certificatesData.length,
            icon: Award,
            color: "text-blue-600",
        },
        {
            title: "Beginner Certificates",
            value: countLevel("Beginner"),
            icon: ShieldCheck,
            color: "text-green-600",
        },
        {
            title: "Intermediate Certificates",
            value: countLevel("Intermediate"),
            icon: ShieldCheck,
            color: "text-green-600",
        },
        {
            title: "Advanced Certificates",
            value: countLevel("Advanced"),
            icon: ShieldCheck,
            color: "text-green-600",
        },
    ];

    // Impression / enregistrement PDF du certificat
    const downloadCertificate = (cert) => {
        const escapeHTML = (value) =>
            String(value).replace(/[&<>"']/g, (char) => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;",
            })[char]);

        const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <title>Certificate ${escapeHTML(cert.id)}</title>

          <style>
            @page {
              size: A4 landscape;
              margin: 0;
            }

            * {
              box-sizing: border-box;
            }

            html,
            body {
              margin: 0;
              padding: 0;
              width: 100%;
              height: 100%;
              font-family: Arial, sans-serif;
              color: #0f172a;
            }

            .page {
              width: 297mm;
              height: 210mm;
              padding: 15mm;
              display: flex;
              align-items: center;
              justify-content: center;
            }

            .certificate {
              width: 100%;
              height: 100%;
              border: 5px double #2563eb;
              padding: 10mm;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 5mm;
              text-align: center;
            }

            h1,
            h2,
            p {
              margin: 0;
            }

            .brand {
              color: #2563eb;
              font-size: 30px;
              font-weight: bold;
            }

            .heading {
              font-size: 25px;
              font-weight: bold;
            }

            .recipient {
              font-size: 32px;
              font-weight: bold;
              color: #1d4ed8;
            }

            .level {
              font-size: 23px;
              font-weight: bold;
            }

            p {
              font-size: 16px;
            }

            .certificate-id {
              font-size: 13px;
              margin-top: 5mm;
            }

            @media print {
              html,
              body {
                width: 297mm;
                height: 210mm;
                overflow: hidden;
              }

              .page {
                break-after: avoid;
                page-break-after: avoid;
              }

              .certificate {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
            }
          </style>
        </head>

        <body>
          <div class="page">
            <div class="certificate">

              <h1 class="brand">
                Security Awareness Tool
              </h1>

              <h2 class="heading">
                Certificate of Achievement
              </h2>

              <p>
                This certificate is awarded to
              </p>

              <h2 class="recipient">
                ${escapeHTML(cert.name)}
              </h2>

              <p>
                For successfully completing the
              </p>

              <h2 class="level">
                ${escapeHTML(cert.level)}
                Security Awareness Level
              </h2>

              <p>
                Issued on: ${escapeHTML(cert.issueDate)}
              </p>

              <p class="certificate-id">
                Certificate ID: ${escapeHTML(cert.id)}
              </p>

            </div>
          </div>
        </body>
      </html>
    `;

        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            alert(
                "Please allow pop-ups to print the certificate."
            );
            return;
        }

        printWindow.document.open();
        printWindow.document.write(html);
        printWindow.document.close();

        printWindow.onload = () => {
            printWindow.focus();
            printWindow.print();
        };
    };

    return (
        <div className="w-full min-w-0 space-y-4">

            {/* HEADER */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Certificates Management
                </h1>
            </div>

            {/* STATISTICS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="bg-white rounded-xl border border-slate-200 shadow-sm p-4"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-slate-500">
                                    {stat.title}
                                </p>

                                <Icon
                                    size={22}
                                    className={stat.color}
                                />
                            </div>

                            <p className="text-2xl font-bold text-slate-900 mt-2">
                                {stat.value}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* CERTIFICATES TABLE */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">

                {/* TABLE HEADER */}
                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Issued Certificates
                        </h2>

                        <p className="text-sm text-slate-500 mt-1">
                            View and manage certificates earned by learners
                        </p>
                    </div>

                    {/* SEARCH AND FILTER */}
                    <div className="flex flex-wrap gap-3">

                        <div className="flex items-center gap-2 border border-slate-200 rounded-lg px-3 py-2">
                            <Search
                                size={18}
                                className="text-slate-400"
                            />

                            <input
                                type="text"
                                placeholder="Search certificates..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                className="outline-none bg-transparent text-sm w-40"
                            />
                        </div>

                        <select
                            value={levelFilter}
                            onChange={(e) =>
                                setLevelFilter(e.target.value)
                            }
                            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
                        >
                            <option value="All">All Levels</option>
                            <option value="Beginner">Beginner</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Advanced">Advanced</option>
                        </select>
                    </div>
                </div>

                {/* TABLE */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                {[
                                    "Certificate ID",
                                    "User",
                                    "Level",
                                    "Issue Date",
                                    "Status",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className="px-3 py-3 font-semibold"
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCertificates.map((cert) => (
                                <tr
                                    key={cert.id}
                                    className="border-t border-slate-100"
                                >

                                    {/* ID */}
                                    <td className="px-3 py-3 font-medium text-blue-600">
                                        {cert.id}
                                    </td>

                                    {/* USER */}
                                    <td className="px-3 py-3">
                                        <p className="font-medium text-slate-900">
                                            {cert.name}
                                        </p>

                                        <p className="text-xs text-slate-500 mt-1">
                                            {cert.email}
                                        </p>
                                    </td>

                                    {/* LEVEL */}
                                    <td className="px-3 py-3">
                                        {cert.level}
                                    </td>

                                    {/* DATE */}
                                    <td className="px-3 py-3">
                                        {cert.issueDate}
                                    </td>

                                    {/* STATUS */}
                                    <td className="px-3 py-3">
                                        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                                            <CheckCircle2 size={13} />
                                            {cert.status}
                                        </span>
                                    </td>

                                    {/* ACTIONS */}
                                    <td className="px-3 py-3">
                                        <div className="flex items-center gap-2">

                                            <button
                                                type="button"
                                                title="View certificate"
                                                onClick={() =>
                                                    setSelectedCertificate(cert)
                                                }
                                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                                            >
                                                <Eye size={18} />
                                            </button>

                                            <button
                                                type="button"
                                                title="Print / Save as PDF"
                                                onClick={() =>
                                                    downloadCertificate(cert)
                                                }
                                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg"
                                            >
                                                <Download size={18} />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))}

                            {filteredCertificates.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="text-center py-8 text-slate-500"
                                    >
                                        No certificates found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* CERTIFICATE DETAILS MODAL */}
            {selectedCertificate && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">

                    <div className="bg-white rounded-xl w-full max-w-lg shadow-xl p-5 max-h-[90vh] overflow-y-auto">

                        {/* MODAL HEADER */}
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold text-slate-900">
                                Certificate Details
                            </h2>

                            <button
                                type="button"
                                onClick={() =>
                                    setSelectedCertificate(null)
                                }
                                className="text-slate-500 hover:text-slate-900"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {/* CERTIFICATE PREVIEW */}
                        <div className="border-2 border-blue-200 rounded-xl p-5 text-center">

                            <Award
                                size={42}
                                className="text-blue-600 mx-auto mb-3"
                            />

                            <h3 className="text-xl font-bold text-slate-900">
                                Certificate of Achievement
                            </h3>

                            <p className="text-slate-500 text-sm mt-3">
                                This certificate is awarded to
                            </p>

                            <p className="text-2xl font-bold text-blue-700 mt-2">
                                {selectedCertificate.name}
                            </p>

                            <p className="text-slate-600 mt-3">
                                For successfully completing the
                            </p>

                            <p className="font-semibold text-slate-900 mt-1">
                                {selectedCertificate.level}
                                {" "}Security Awareness Level
                            </p>

                            <div className="border-t border-slate-200 mt-4 pt-3 text-sm text-slate-500 space-y-2">
                                <p>
                                    Certificate ID:
                                    {" "}{selectedCertificate.id}
                                </p>

                                <p>
                                    Issued on:
                                    {" "}{selectedCertificate.issueDate}
                                </p>

                                <p>
                                    Status:
                                    {" "}{selectedCertificate.status}
                                </p>
                            </div>
                        </div>

                        {/* DOWNLOAD BUTTON */}
                        <button
                            type="button"
                            onClick={() =>
                                downloadCertificate(selectedCertificate)
                            }
                            className="w-full mt-4 flex items-center justify-center gap-2 bg-blue-600 text-white rounded-lg px-4 py-3 hover:bg-blue-700"
                        >
                            <FileText size={18} />
                            Print / Save as PDF
                        </button>

                    </div>
                </div>
            )}
        </div>
    );
}
