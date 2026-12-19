import { useState } from "react";
import {
    AlertCircleIcon,
    ArrowRightIcon,
    BriefcaseIcon,
    BuildingIcon,
    CalendarIcon,
    ClipboardIcon,
    MapPinIcon,
    PlusIcon
} from "./Icons";
import { formatDisplayDate, getCompanyAvatar } from "../utils/jobHelpers";
import "./JobForm.css";

const JOB_TYPES = ["Full Time", "Internship", "Part Time", "Contract"];
const STATUSES = ["Applied", "Interview", "Selected", "Rejected"];

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

const createInitialForm = () => ({
    companyName: "",
    jobRole: "",
    location: "",
    appliedDate: getTodayDate(),
    status: "Applied",
    jobType: "Full Time"
});

function JobForm({ onAdd, onViewAll }) {
    const [formData, setFormData] = useState(createInitialForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [justSaved, setJustSaved] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
        setError("");
        setJustSaved(false);
    };

    const setFieldValue = (name, value) => {
        setFormData(previous => ({
            ...previous,
            [name]: value
        }));
        setError("");
        setJustSaved(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (
            !formData.companyName.trim() ||
            !formData.jobRole.trim() ||
            !formData.location.trim() ||
            !formData.appliedDate
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (formData.appliedDate > getTodayDate()) {
            setError("Applied date cannot be in the future.");
            return;
        }

        try {
            setLoading(true);
            await onAdd({
                companyName: formData.companyName.trim(),
                jobRole: formData.jobRole.trim(),
                location: formData.location.trim(),
                appliedDate: formData.appliedDate,
                status: formData.status,
                jobType: formData.jobType
            });

            setFormData(createInitialForm());
            setJustSaved(true);
        } catch {
            // Toast notification is handled in App.jsx; preserve form inputs for retry
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setFormData(createInitialForm());
        setError("");
        setJustSaved(false);
    };

    const previewCompany = formData.companyName.trim() || "Infosys";
    const previewRole = formData.jobRole.trim() || "Java Developer";
    const previewLocation = formData.location.trim() || "Bengaluru";
    const previewAvatar = getCompanyAvatar(previewCompany);
    const isPlaceholder = !formData.companyName.trim() && !formData.jobRole.trim();

    return (
        <div className="job-form-page">
            {/* Page Header */}
            <div className="form-page-header">
                <div>
                    <span className="page-eyebrow">APPLICATION MANAGEMENT</span>
                    <h2>Add New Application</h2>
                    <p>Capture every opportunity and preview how it lands in your pipeline.</p>
                </div>

                <div className="form-header-icon">
                    <BriefcaseIcon size={24} />
                </div>
            </div>

            <div className="form-layout-grid">
                {/* Main Form Card */}
                <form className="job-form-card" onSubmit={handleSubmit}>
                    {/* Company Information */}
                    <div className="form-section">
                        <div className="form-section-heading">
                            <div className="section-icon">
                                <BuildingIcon size={18} />
                            </div>
                            <div>
                                <h3>Company Information</h3>
                                <p>Enter the company, role title, and work arrangement.</p>
                            </div>
                        </div>

                        <div className="form-grid">
                            <div className="form-group">
                                <label htmlFor="companyName">
                                    Company Name <span>*</span>
                                </label>
                                <input
                                    id="companyName"
                                    type="text"
                                    name="companyName"
                                    placeholder="e.g. Infosys"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="jobRole">
                                    Job Role <span>*</span>
                                </label>
                                <input
                                    id="jobRole"
                                    type="text"
                                    name="jobRole"
                                    placeholder="e.g. Java Developer"
                                    value={formData.jobRole}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="location">
                                    Location <span>*</span>
                                </label>
                                <input
                                    id="location"
                                    type="text"
                                    name="location"
                                    placeholder="e.g. Bengaluru"
                                    value={formData.location}
                                    onChange={handleChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="appliedDate">
                                    Applied Date <span>*</span>
                                </label>
                                <input
                                    id="appliedDate"
                                    type="date"
                                    name="appliedDate"
                                    value={formData.appliedDate}
                                    onChange={handleChange}
                                    max={getTodayDate()}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-divider" />

                    {/* Application Details (Segmented Controls) */}
                    <div className="form-section">
                        <div className="form-section-heading">
                            <div className="section-icon">
                                <ClipboardIcon size={18} />
                            </div>
                            <div>
                                <h3>Pipeline Details</h3>
                                <p>Pick the employment type and current stage.</p>
                            </div>
                        </div>

                        <div className="form-group selector-block">
                            <label>
                                Job Type <span>*</span>
                            </label>
                            <div className="segmented-pills" role="group" aria-label="Job type">
                                {JOB_TYPES.map(type => (
                                    <button
                                        key={type}
                                        type="button"
                                        className={`seg-pill ${formData.jobType === type ? "active" : ""}`}
                                        onClick={() => setFieldValue("jobType", type)}
                                        aria-pressed={formData.jobType === type}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group selector-block">
                            <label>
                                Application Status <span>*</span>
                            </label>
                            <div className="segmented-pills" role="group" aria-label="Application status">
                                {STATUSES.map(status => (
                                    <button
                                        key={status}
                                        type="button"
                                        className={`seg-pill status-${status.toLowerCase()} ${
                                            formData.status === status ? "active" : ""
                                        }`}
                                        onClick={() => setFieldValue("status", status)}
                                        aria-pressed={formData.status === status}
                                    >
                                        <span className="seg-dot" />
                                        {status}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="form-alert error-alert" role="alert">
                            <AlertCircleIcon size={17} />
                            <span>{error}</span>
                        </div>
                    )}

                    {justSaved && onViewAll && (
                        <div className="form-alert success-alert" role="status">
                            <span>Application saved! Ready to add another or review your board.</span>
                            <button
                                type="button"
                                className="inline-link-btn"
                                onClick={onViewAll}
                            >
                                View Applications <ArrowRightIcon size={14} />
                            </button>
                        </div>
                    )}

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={handleReset}
                            disabled={loading}
                        >
                            Clear Form
                        </button>

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={loading}
                        >
                            <PlusIcon size={16} />
                            {loading ? "Saving..." : "Save Application"}
                        </button>
                    </div>
                </form>

                {/* Live Preview Sidebar */}
                <aside className="form-preview-column" aria-label="Live card preview">
                    <div className="preview-panel">
                        <span className="preview-eyebrow">LIVE CARD PREVIEW</span>
                        <p className="preview-subtitle">
                            How this role will look on your Kanban board
                        </p>

                        <div className={`preview-card ${isPlaceholder ? "is-sample" : ""}`}>
                            <div className="preview-card-top">
                                <span
                                    className="company-avatar preview-avatar"
                                    style={{ background: previewAvatar.gradient }}
                                >
                                    {previewAvatar.initials}
                                </span>
                                <div className="preview-title">
                                    <strong>{previewCompany}</strong>
                                    <span>{previewRole}</span>
                                </div>
                            </div>

                            <div className="preview-meta">
                                <span className="meta-inline">
                                    <MapPinIcon size={13} />
                                    {previewLocation}
                                </span>
                                <span className="meta-inline tabular-nums">
                                    <CalendarIcon size={13} />
                                    {formatDisplayDate(formData.appliedDate)}
                                </span>
                            </div>

                            <div className="preview-footer">
                                <span className="job-type">{formData.jobType}</span>
                                <span
                                    className={`status-badge ${formData.status.toLowerCase()}`}
                                >
                                    {formData.status}
                                </span>
                            </div>
                        </div>

                        <div className="preview-tips">
                            <h4>Quick Tips</h4>
                            <ul>
                                <li>Use consistent role titles for cleaner search & filtering.</li>
                                <li>Update statuses quickly from the Board view via drag & drop.</li>
                                <li>Export your filtered list anytime as CSV.</li>
                            </ul>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}

export default JobForm;
