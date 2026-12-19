import { useEffect, useMemo, useState } from "react";
import {
    BriefcaseIcon,
    CalendarIcon,
    CloseIcon,
    DownloadIcon,
    EditIcon,
    KanbanIcon,
    ListIcon,
    MapPinIcon,
    PlusIcon,
    SearchIcon,
    TrashIcon
} from "./Icons";
import { formatDisplayDate, getCompanyAvatar } from "../utils/jobHelpers";
import "./JobList.css";

const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];
const JOB_TYPES = ["Full Time", "Internship", "Part Time", "Contract"];

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function JobList({
    jobs = [],
    initialStatusFilter = "All",
    onDelete,
    onUpdate,
    onAddClick
}) {
    const [viewMode, setViewMode] = useState("table"); // "table" | "kanban"
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState(initialStatusFilter || "All");
    const [jobTypeFilter, setJobTypeFilter] = useState("All");
    const [sortOrder, setSortOrder] = useState("newest");

    // Slide-over Edit Drawer state
    const [editingJob, setEditingJob] = useState(null);
    const [editData, setEditData] = useState({});
    const [editError, setEditError] = useState("");
    const [savingId, setSavingId] = useState(null);

    // Delete confirmation modal state
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Kanban drag state
    const [draggedJobId, setDraggedJobId] = useState(null);
    const [dragOverColumn, setDragOverColumn] = useState(null);

    // Close drawer/modal on Escape
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                if (deleteTarget && !deletingId) setDeleteTarget(null);
                else if (editingJob && !savingId) setEditingJob(null);
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [deleteTarget, deletingId, editingJob, savingId]);

    const statusCounts = useMemo(() => {
        const counts = { All: jobs.length, Applied: 0, Interview: 0, Selected: 0, Rejected: 0 };
        jobs.forEach(job => {
            if (Object.prototype.hasOwnProperty.call(counts, job.status)) {
                counts[job.status] += 1;
            }
        });
        return counts;
    }, [jobs]);

    const filteredJobs = useMemo(() => {
        const search = searchTerm.toLowerCase().trim();

        const result = jobs.filter(job => {
            const matchesSearch =
                !search ||
                (job.companyName || "").toLowerCase().includes(search) ||
                (job.jobRole || "").toLowerCase().includes(search) ||
                (job.location || "").toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "All" || job.status === statusFilter;

            const matchesJobType =
                jobTypeFilter === "All" || job.jobType === jobTypeFilter;

            return matchesSearch && matchesStatus && matchesJobType;
        });

        result.sort((a, b) => {
            const dateA = a.appliedDate ? new Date(`${a.appliedDate}T00:00:00`).getTime() : 0;
            const dateB = b.appliedDate ? new Date(`${b.appliedDate}T00:00:00`).getTime() : 0;
            if (sortOrder === "company") {
                return (a.companyName || "").localeCompare(b.companyName || "");
            }
            return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
        });

        return result;
    }, [jobs, searchTerm, statusFilter, jobTypeFilter, sortOrder]);

    const hasFilters =
        searchTerm !== "" || statusFilter !== "All" || jobTypeFilter !== "All";

    const clearFilters = () => {
        setSearchTerm("");
        setStatusFilter("All");
        setJobTypeFilter("All");
        setSortOrder("newest");
    };

    // Quick inline status change (Table & Kanban)
    const handleQuickStatusChange = async (job, nextStatus) => {
        if (!nextStatus || job.status === nextStatus) return;

        try {
            setSavingId(job.id);
            await onUpdate(job.id, {
                companyName: job.companyName,
                jobRole: job.jobRole,
                location: job.location,
                appliedDate: job.appliedDate,
                status: nextStatus,
                jobType: job.jobType
            });
        } catch {
            // Global toast in App.jsx notifies user
        } finally {
            setSavingId(null);
        }
    };

    // Open slide-over editor
    const handleEditOpen = (job) => {
        setEditingJob(job);
        setEditData({
            companyName: job.companyName || "",
            jobRole: job.jobRole || "",
            location: job.location || "",
            appliedDate: job.appliedDate || getTodayDate(),
            status: job.status || "Applied",
            jobType: job.jobType || "Full Time"
        });
        setEditError("");
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditData(prev => ({ ...prev, [name]: value }));
        setEditError("");
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        if (
            !editData.companyName.trim() ||
            !editData.jobRole.trim() ||
            !editData.location.trim() ||
            !editData.appliedDate
        ) {
            setEditError("Please fill in all required fields.");
            return;
        }
        if (editData.appliedDate > getTodayDate()) {
            setEditError("Applied date cannot be in the future.");
            return;
        }

        try {
            setSavingId(editingJob.id);
            setEditError("");
            await onUpdate(editingJob.id, {
                ...editData,
                companyName: editData.companyName.trim(),
                jobRole: editData.jobRole.trim(),
                location: editData.location.trim()
            });
            setEditingJob(null);
            setEditData({});
        } catch (err) {
            setEditError(err.message || "Unable to update application.");
        } finally {
            setSavingId(null);
        }
    };

    // Confirm delete
    const handleConfirmDelete = async () => {
        if (!deleteTarget) return;
        try {
            setDeletingId(deleteTarget.id);
            await onDelete(deleteTarget.id);
            setDeleteTarget(null);
        } catch {
            // Toast already handled in App.jsx
        } finally {
            setDeletingId(null);
        }
    };

    // Export CSV
    const handleExportCSV = () => {
        const headers = ["Company", "Job Role", "Location", "Applied Date", "Status", "Job Type"];
        const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
        const rows = filteredJobs.map(job => [
            job.companyName,
            job.jobRole,
            job.location,
            job.appliedDate,
            job.status,
            job.jobType
        ].map(escapeCell).join(","));

        const csv = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `jobtrack-applications-${getTodayDate()}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    // Kanban Drag & Drop handlers
    const handleDragStart = (event, jobId) => {
        setDraggedJobId(jobId);
        event.dataTransfer.setData("text/plain", String(jobId));
        event.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (event, status) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        if (dragOverColumn !== status) setDragOverColumn(status);
    };

    const handleDrop = async (event, targetStatus) => {
        event.preventDefault();
        const rawId = event.dataTransfer.getData("text/plain");
        const droppedId = rawId ? Number(rawId) : draggedJobId;
        setDragOverColumn(null);
        setDraggedJobId(null);

        const job = jobs.find(j => j.id === droppedId);
        if (job && job.status !== targetStatus) {
            await handleQuickStatusChange(job, targetStatus);
        }
    };

    return (
        <div className="job-list-page">
            {/* Page Heading */}
            <div className="job-list-header">
                <div>
                    <span className="page-eyebrow">PIPELINE</span>
                    <h2>Job Applications</h2>
                    <p>Search, filter, update statuses, or drag cards across your pipeline.</p>
                </div>

                <div className="header-right-actions">
                    {filteredJobs.length > 0 && (
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={handleExportCSV}
                            title="Download filtered applications as CSV"
                        >
                            <DownloadIcon size={15} />
                            <span>Export CSV</span>
                        </button>
                    )}

                    <div className="view-toggle" role="group" aria-label="View mode">
                        <button
                            type="button"
                            className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
                            onClick={() => setViewMode("table")}
                            aria-pressed={viewMode === "table"}
                        >
                            <ListIcon size={15} />
                            <span>Table</span>
                        </button>
                        <button
                            type="button"
                            className={`view-toggle-btn ${viewMode === "kanban" ? "active" : ""}`}
                            onClick={() => setViewMode("kanban")}
                            aria-pressed={viewMode === "kanban"}
                        >
                            <KanbanIcon size={15} />
                            <span>Board</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Interactive Status Summary Filter Pills */}
            <div className="job-summary-grid" role="group" aria-label="Filter by status">
                {["All", ...STATUSES].map(status => {
                    const isActive = statusFilter === status;
                    const count = statusCounts[status];
                    return (
                        <button
                            type="button"
                            key={status}
                            className={`job-summary-card ${status.toLowerCase()} ${isActive ? "active" : ""}`}
                            onClick={() => setStatusFilter(status)}
                            aria-pressed={isActive}
                        >
                            <div className="summary-label">
                                {status !== "All" && <span className="summary-dot" />}
                                <span>{status === "Interview" ? "Interviews" : status}</span>
                            </div>
                            <strong className="tabular-nums">{count}</strong>
                        </button>
                    );
                })}
            </div>

            {/* Search & Filters */}
            <div className="filter-panel">
                <div className="filter-row">
                    <div className="search-box">
                        <SearchIcon size={17} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search company, job role, or location..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            aria-label="Search applications"
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                className="search-clear-btn"
                                onClick={() => setSearchTerm("")}
                                aria-label="Clear search"
                            >
                                <CloseIcon size={14} />
                            </button>
                        )}
                    </div>

                    <div className="filter-controls">
                        <select
                            value={jobTypeFilter}
                            onChange={e => setJobTypeFilter(e.target.value)}
                            aria-label="Filter by job type"
                        >
                            <option value="All">All Job Types</option>
                            {JOB_TYPES.map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>

                        <select
                            value={sortOrder}
                            onChange={e => setSortOrder(e.target.value)}
                            aria-label="Sort applications"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="company">Company (A–Z)</option>
                        </select>

                        {hasFilters && (
                            <button
                                type="button"
                                className="clear-filter-btn"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>

                <div className="filter-result">
                    Showing <strong className="tabular-nums">{filteredJobs.length}</strong> of{" "}
                    <strong className="tabular-nums">{jobs.length}</strong> applications
                    {viewMode === "kanban" && (
                        <span className="kanban-tip"> · Drag cards between columns to update status</span>
                    )}
                </div>
            </div>

            {/* Empty State */}
            {filteredJobs.length === 0 ? (
                <div className="job-empty-panel">
                    <div className="empty-icon">
                        <BriefcaseIcon size={24} />
                    </div>
                    <h3>
                        {jobs.length === 0
                            ? "No applications yet"
                            : "No matching applications found"}
                    </h3>
                    <p>
                        {jobs.length === 0
                            ? "Add your first job application to start tracking your career pipeline."
                            : "Try adjusting your search query or clearing your active filters."}
                    </p>
                    <div className="empty-actions">
                        {hasFilters && (
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={clearFilters}
                            >
                                Clear Filters
                            </button>
                        )}
                        {jobs.length === 0 && onAddClick && (
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={onAddClick}
                            >
                                <PlusIcon size={16} />
                                Add Application
                            </button>
                        )}
                    </div>
                </div>
            ) : viewMode === "table" ? (
                /* ================= TABLE VIEW ================= */
                <div className="job-table-panel">
                    <div className="job-table-wrapper">
                        <table className="job-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Job Role</th>
                                    <th>Location</th>
                                    <th>Applied Date</th>
                                    <th>Status</th>
                                    <th>Job Type</th>
                                    <th className="actions-col">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredJobs.map(job => {
                                    const avatar = getCompanyAvatar(job.companyName);
                                    const statusSlug = (job.status || "applied").toLowerCase();
                                    const isBusy = savingId === job.id || deletingId === job.id;

                                    return (
                                        <tr key={job.id} className={isBusy ? "row-busy" : ""}>
                                            <td>
                                                <div className="company-cell">
                                                    <span
                                                        className="company-avatar"
                                                        style={{ background: avatar.gradient }}
                                                    >
                                                        {avatar.initials}
                                                    </span>
                                                    <span className="job-company">
                                                        {job.companyName}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="job-role-cell">{job.jobRole}</td>
                                            <td>
                                                <span className="meta-inline">
                                                    <MapPinIcon size={13} />
                                                    {job.location}
                                                </span>
                                            </td>
                                            <td className="tabular-nums">
                                                {formatDisplayDate(job.appliedDate)}
                                            </td>
                                            <td>
                                                <select
                                                    className={`inline-status-select ${statusSlug}`}
                                                    value={job.status}
                                                    onChange={e =>
                                                        handleQuickStatusChange(job, e.target.value)
                                                    }
                                                    disabled={isBusy}
                                                    aria-label={`Change status for ${job.companyName}`}
                                                >
                                                    {STATUSES.map(status => (
                                                        <option key={status} value={status}>
                                                            {status}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <span className="job-type">{job.jobType}</span>
                                            </td>
                                            <td className="actions-col">
                                                <div className="job-actions">
                                                    <button
                                                        type="button"
                                                        className="icon-action-btn edit"
                                                        onClick={() => handleEditOpen(job)}
                                                        disabled={isBusy}
                                                        title="Edit application"
                                                        aria-label={`Edit ${job.companyName}`}
                                                    >
                                                        <EditIcon size={14} />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="icon-action-btn delete"
                                                        onClick={() => setDeleteTarget(job)}
                                                        disabled={isBusy}
                                                        title="Delete application"
                                                        aria-label={`Delete ${job.companyName}`}
                                                    >
                                                        <TrashIcon size={14} />
                                                        <span>Delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* ================= KANBAN BOARD VIEW ================= */
                <div className="kanban-board">
                    {STATUSES.map(status => {
                        const columnJobs = filteredJobs.filter(j => j.status === status);
                        const isOver = dragOverColumn === status;
                        return (
                            <section
                                key={status}
                                className={`kanban-column ${status.toLowerCase()} ${isOver ? "drag-over" : ""}`}
                                onDragOver={e => handleDragOver(e, status)}
                                onDragLeave={() => setDragOverColumn(null)}
                                onDrop={e => handleDrop(e, status)}
                            >
                                <header className="kanban-column-header">
                                    <div className="kanban-col-title">
                                        <span className="kanban-dot" />
                                        <h3>{status}</h3>
                                    </div>
                                    <span className="kanban-count tabular-nums">
                                        {columnJobs.length}
                                    </span>
                                </header>

                                <div className="kanban-cards">
                                    {columnJobs.length === 0 ? (
                                        <div className="kanban-empty">
                                            Drop a card here
                                        </div>
                                    ) : (
                                        columnJobs.map(job => {
                                            const avatar = getCompanyAvatar(job.companyName);
                                            const isDragging = draggedJobId === job.id;
                                            return (
                                                <article
                                                    key={job.id}
                                                    className={`kanban-card ${isDragging ? "dragging" : ""}`}
                                                    draggable
                                                    onDragStart={e => handleDragStart(e, job.id)}
                                                    onDragEnd={() => {
                                                        setDraggedJobId(null);
                                                        setDragOverColumn(null);
                                                    }}
                                                >
                                                    <div className="kanban-card-top">
                                                        <span
                                                            className="company-avatar"
                                                            style={{ background: avatar.gradient }}
                                                        >
                                                            {avatar.initials}
                                                        </span>
                                                        <div className="kanban-card-title">
                                                            <strong>{job.companyName}</strong>
                                                            <span>{job.jobRole}</span>
                                                        </div>
                                                    </div>

                                                    <div className="kanban-card-meta">
                                                        <span className="meta-inline">
                                                            <MapPinIcon size={12} />
                                                            {job.location}
                                                        </span>
                                                        <span className="meta-inline tabular-nums">
                                                            <CalendarIcon size={12} />
                                                            {formatDisplayDate(job.appliedDate)}
                                                        </span>
                                                    </div>

                                                    <div className="kanban-card-footer">
                                                        <span className="job-type">{job.jobType}</span>
                                                        <div className="kanban-card-actions">
                                                            <button
                                                                type="button"
                                                                className="mini-icon-btn"
                                                                onClick={() => handleEditOpen(job)}
                                                                title="Edit"
                                                                aria-label={`Edit ${job.companyName}`}
                                                            >
                                                                <EditIcon size={14} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="mini-icon-btn danger"
                                                                onClick={() => setDeleteTarget(job)}
                                                                title="Delete"
                                                                aria-label={`Delete ${job.companyName}`}
                                                            >
                                                                <TrashIcon size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </article>
                                            );
                                        })
                                    )}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}

            {/* ================= SLIDE-OVER EDIT DRAWER ================= */}
            {editingJob && (
                <div
                    className="overlay-backdrop"
                    onClick={() => !savingId && setEditingJob(null)}
                >
                    <aside
                        className="edit-drawer"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Edit application"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="drawer-header">
                            <div>
                                <span className="page-eyebrow">EDIT APPLICATION</span>
                                <h3>{editingJob.companyName}</h3>
                            </div>
                            <button
                                type="button"
                                className="drawer-close-btn"
                                onClick={() => setEditingJob(null)}
                                disabled={Boolean(savingId)}
                                aria-label="Close edit drawer"
                            >
                                <CloseIcon size={18} />
                            </button>
                        </div>

                        <form className="drawer-form" onSubmit={handleEditSubmit}>
                            <div className="drawer-field">
                                <label htmlFor="edit-company">Company Name *</label>
                                <input
                                    id="edit-company"
                                    name="companyName"
                                    value={editData.companyName}
                                    onChange={handleEditChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="drawer-field">
                                <label htmlFor="edit-role">Job Role *</label>
                                <input
                                    id="edit-role"
                                    name="jobRole"
                                    value={editData.jobRole}
                                    onChange={handleEditChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="drawer-field">
                                <label htmlFor="edit-location">Location *</label>
                                <input
                                    id="edit-location"
                                    name="location"
                                    value={editData.location}
                                    onChange={handleEditChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="drawer-field">
                                <label htmlFor="edit-date">Applied Date *</label>
                                <input
                                    id="edit-date"
                                    type="date"
                                    name="appliedDate"
                                    value={editData.appliedDate}
                                    onChange={handleEditChange}
                                    max={getTodayDate()}
                                    required
                                />
                            </div>

                            <div className="drawer-field">
                                <label>Job Type *</label>
                                <div className="pill-group">
                                    {JOB_TYPES.map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            className={`choice-pill ${editData.jobType === type ? "active" : ""}`}
                                            onClick={() =>
                                                setEditData(prev => ({ ...prev, jobType: type }))
                                            }
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="drawer-field">
                                <label>Status *</label>
                                <div className="pill-group">
                                    {STATUSES.map(status => (
                                        <button
                                            key={status}
                                            type="button"
                                            className={`choice-pill status-${status.toLowerCase()} ${
                                                editData.status === status ? "active" : ""
                                            }`}
                                            onClick={() =>
                                                setEditData(prev => ({ ...prev, status }))
                                            }
                                        >
                                            {status}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {editError && (
                                <div className="drawer-error" role="alert">
                                    {editError}
                                </div>
                            )}

                            <div className="drawer-footer">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={() => setEditingJob(null)}
                                    disabled={Boolean(savingId)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={Boolean(savingId)}
                                >
                                    {savingId ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </aside>
                </div>
            )}

            {/* ================= DELETE CONFIRMATION MODAL ================= */}
            {deleteTarget && (
                <div
                    className="overlay-backdrop center"
                    onClick={() => !deletingId && setDeleteTarget(null)}
                >
                    <div
                        className="confirm-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delete-modal-title"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="confirm-icon">
                            <TrashIcon size={20} />
                        </div>
                        <h3 id="delete-modal-title">Delete application?</h3>
                        <p>
                            Are you sure you want to remove{" "}
                            <strong>{deleteTarget.companyName}</strong> ({deleteTarget.jobRole})?
                            This action cannot be undone.
                        </p>
                        <div className="confirm-actions">
                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={() => setDeleteTarget(null)}
                                disabled={Boolean(deletingId)}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn-danger"
                                onClick={handleConfirmDelete}
                                disabled={Boolean(deletingId)}
                            >
                                {deletingId ? "Deleting..." : "Delete Application"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default JobList;
