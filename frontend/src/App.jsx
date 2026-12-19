import { useState, useEffect, useCallback } from "react";
import "./App.css";

import {
    getAllJobs,
    addJob as createJob,
    updateJob as updateJobAPI,
    deleteJob as deleteJobAPI
} from "./services/jobService";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import JobForm from "./components/JobForm";
import JobList from "./components/JobList";
import Toast from "./components/Toast";
import { AlertCircleIcon, RefreshIcon } from "./components/Icons";

function App() {
    const [activePage, setActivePage] = useState("Dashboard");
    const [statusFilterRequest, setStatusFilterRequest] = useState("All");

    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem("jobtrack_theme");
        if (saved === "dark" || saved === "light") return saved;
        return window.matchMedia?.("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light";
    });

    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [toast, setToast] = useState({
        message: "",
        type: "success"
    });

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("jobtrack_theme", theme);
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme(prev => (prev === "light" ? "dark" : "light"));
    }, []);

    const showToast = useCallback((message, type = "success") => {
        setToast({ message, type });
    }, []);

    const closeToast = useCallback(() => {
        setToast({ message: "", type: "success" });
    }, []);

    const loadJobs = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getAllJobs();
            setJobs(Array.isArray(data) ? data : []);
            setError("");
        } catch (err) {
            setError(err.message || "Unable to connect to the JobTrack server.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        getAllJobs()
            .then(data => {
                if (!active) return;
                setJobs(Array.isArray(data) ? data : []);
                setError("");
            })
            .catch(err => {
                if (!active) return;
                setError(err.message || "Unable to connect to the JobTrack server.");
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    // Navigate helper (optionally pre-filtering Applications by status)
    const navigateTo = useCallback((page, status = "All") => {
        setStatusFilterRequest(status);
        setActivePage(page);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, []);

    const handleAddJob = async (newJob) => {
        try {
            const savedJob = await createJob(newJob);
            setJobs(previousJobs => [...previousJobs, savedJob]);
            setError("");
            showToast("Application added successfully!", "success");
            return savedJob;
        } catch (err) {
            showToast(err.message || "Unable to add application.", "error");
            throw err;
        }
    };

    const handleDeleteJob = async (id) => {
        try {
            await deleteJobAPI(id);
            setJobs(previousJobs =>
                previousJobs.filter(job => job.id !== id)
            );
            showToast("Application deleted successfully!", "success");
        } catch (err) {
            showToast(err.message || "Unable to delete application.", "error");
            throw err;
        }
    };

    const handleUpdateJob = async (id, updatedJob) => {
        try {
            const savedJob = await updateJobAPI(id, updatedJob);
            setJobs(previousJobs =>
                previousJobs.map(job => (job.id === id ? savedJob : job))
            );
            showToast("Application updated successfully!", "success");
            return savedJob;
        } catch (err) {
            showToast(err.message || "Unable to update application.", "error");
            throw err;
        }
    };

    return (
        <div className="app-shell">
            <Toast
                message={toast.message}
                type={toast.type}
                onClose={closeToast}
            />

            <Navbar
                theme={theme}
                onToggleTheme={toggleTheme}
                onQuickAdd={() => navigateTo("Add Application")}
                onLogoClick={() => navigateTo("Dashboard")}
            />

            <div className="app-layout">
                <Sidebar
                    activePage={activePage}
                    setActivePage={(page) => navigateTo(page, "All")}
                    jobCount={jobs.length}
                />

                <main className="main-content">
                    {error && (
                        <div className="error-banner" role="alert">
                            <div className="error-banner-left">
                                <AlertCircleIcon size={18} />
                                <span>{error}</span>
                            </div>
                            <button
                                type="button"
                                className="error-retry-btn"
                                onClick={loadJobs}
                            >
                                <RefreshIcon size={14} /> Retry
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <div className="loading-skeleton" aria-busy="true" aria-label="Loading applications">
                            <div className="skeleton-block skeleton-heading" />
                            <div className="skeleton-grid">
                                {[1, 2, 3, 4, 5].map(n => (
                                    <div key={n} className="skeleton-block skeleton-card" />
                                ))}
                            </div>
                            <div className="skeleton-row-2">
                                <div className="skeleton-block skeleton-panel" />
                                <div className="skeleton-block skeleton-panel" />
                            </div>
                            <div className="skeleton-block skeleton-table" />
                        </div>
                    ) : (
                        <div className="page-transition" key={activePage}>
                            {activePage === "Dashboard" && (
                                <Dashboard
                                    jobs={jobs}
                                    onNavigate={navigateTo}
                                />
                            )}

                            {activePage === "Applications" && (
                                <JobList
                                    key={statusFilterRequest}
                                    jobs={jobs}
                                    initialStatusFilter={statusFilterRequest}
                                    onDelete={handleDeleteJob}
                                    onUpdate={handleUpdateJob}
                                    onAddClick={() => navigateTo("Add Application")}
                                />
                            )}

                            {activePage === "Add Application" && (
                                <JobForm
                                    onAdd={handleAddJob}
                                    onViewAll={() => navigateTo("Applications", "All")}
                                />
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default App;
