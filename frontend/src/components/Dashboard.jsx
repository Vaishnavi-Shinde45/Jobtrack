import { useMemo, useState } from "react";
import {
    ArrowRightIcon,
    BriefcaseIcon,
    CalendarIcon,
    CheckCircleIcon,
    LayersIcon,
    PlusIcon,
    SendIcon,
    TrendingUpIcon,
    XCircleIcon
} from "./Icons";
import { formatDisplayDate, getCompanyAvatar } from "../utils/jobHelpers";
import "./Dashboard.css";

const STATUS_META = [
    {
        key: "Applied",
        label: "Applied",
        color: "var(--status-applied)",
        icon: SendIcon,
        cardClass: "applied"
    },
    {
        key: "Interview",
        label: "Interviews",
        color: "var(--status-interview)",
        icon: CalendarIcon,
        cardClass: "interview"
    },
    {
        key: "Selected",
        label: "Selected",
        color: "var(--status-selected)",
        icon: CheckCircleIcon,
        cardClass: "selected"
    },
    {
        key: "Rejected",
        label: "Rejected",
        color: "var(--status-rejected)",
        icon: XCircleIcon,
        cardClass: "rejected"
    }
];

function Dashboard({ jobs = [], onNavigate }) {
    const [hoveredStatus, setHoveredStatus] = useState(null);

    const total = jobs.length;

    const statusCounts = useMemo(() => {
        const counts = { Applied: 0, Interview: 0, Selected: 0, Rejected: 0 };
        jobs.forEach(job => {
            if (Object.prototype.hasOwnProperty.call(counts, job.status)) {
                counts[job.status] += 1;
            }
        });
        return counts;
    }, [jobs]);

    const getPercentage = (count) => {
        return total === 0 ? 0 : Math.round((count / total) * 100);
    };

    const activeCount = statusCounts.Applied + statusCounts.Interview;
    const responseRate = total === 0
        ? 0
        : Math.round(((statusCounts.Interview + statusCounts.Selected) / total) * 100);
    const offerRate = total === 0
        ? 0
        : Math.round((statusCounts.Selected / total) * 100);

    // SVG Donut calculations
    const radius = 72;
    const circumference = 2 * Math.PI * radius;

    const donutSegments = useMemo(() => {
        if (total === 0) return [];
        let offset = 0;
        return STATUS_META.filter(meta => statusCounts[meta.key] > 0).map(meta => {
            const count = statusCounts[meta.key];
            const fraction = count / total;
            const dash = fraction * circumference;
            const segment = {
                ...meta,
                count,
                percentage: Math.round(fraction * 100),
                strokeDasharray: `${dash} ${circumference - dash}`,
                strokeDashoffset: -offset
            };
            offset += dash;
            return segment;
        });
    }, [total, statusCounts, circumference]);

    const recentJobs = useMemo(() => {
        return [...jobs]
            .sort((a, b) => {
                const timeA = a.appliedDate ? new Date(`${a.appliedDate}T00:00:00`).getTime() : 0;
                const timeB = b.appliedDate ? new Date(`${b.appliedDate}T00:00:00`).getTime() : 0;
                return timeB - timeA;
            })
            .slice(0, 6);
    }, [jobs]);

    const centerCount = hoveredStatus ? statusCounts[hoveredStatus] : total;
    const centerLabel = hoveredStatus || "Total Jobs";

    const handleCardClick = (status) => {
        onNavigate?.("Applications", status);
    };

    return (
        <div className="dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <div>
                    <span className="page-eyebrow">OVERVIEW</span>
                    <h2>Dashboard</h2>
                    <p>Welcome back! Here&apos;s a live snapshot of your job search pipeline.</p>
                </div>

                <div className="dashboard-header-actions">
                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => handleCardClick("All")}
                    >
                        View Applications
                    </button>
                    <button
                        type="button"
                        className="btn-primary"
                        onClick={() => onNavigate?.("Add Application")}
                    >
                        <PlusIcon size={16} />
                        Add Application
                    </button>
                </div>
            </div>

            {/* Interactive KPI Cards */}
            <div className="stats-grid">
                <button
                    type="button"
                    className="stat-card total"
                    onClick={() => handleCardClick("All")}
                    title="View all applications"
                >
                    <div className="stat-top">
                        <div className="stat-icon total-icon">
                            <BriefcaseIcon size={18} />
                        </div>
                        <ArrowRightIcon size={15} className="stat-arrow" />
                    </div>
                    <p>Total Applications</p>
                    <h3 className="tabular-nums">{total}</h3>
                    <span>All tracked roles</span>
                </button>

                {STATUS_META.map(meta => {
                    const Icon = meta.icon;
                    const count = statusCounts[meta.key];
                    return (
                        <button
                            type="button"
                            key={meta.key}
                            className={`stat-card ${meta.cardClass}`}
                            onClick={() => handleCardClick(meta.key)}
                            title={`Filter applications by ${meta.key}`}
                        >
                            <div className="stat-top">
                                <div className={`stat-icon ${meta.cardClass}-icon`}>
                                    <Icon size={18} />
                                </div>
                                <ArrowRightIcon size={15} className="stat-arrow" />
                            </div>
                            <p>{meta.label}</p>
                            <h3 className="tabular-nums">{count}</h3>
                            <span>{getPercentage(count)}% of total</span>
                        </button>
                    );
                })}
            </div>

            {/* Pipeline Insights Strip */}
            <div className="insights-strip">
                <div className="insight-item">
                    <div className="insight-icon blue">
                        <LayersIcon size={16} />
                    </div>
                    <div>
                        <small>Active Pipeline</small>
                        <strong className="tabular-nums">{activeCount} {activeCount === 1 ? "role" : "roles"}</strong>
                    </div>
                </div>

                <div className="insight-item">
                    <div className="insight-icon amber">
                        <TrendingUpIcon size={16} />
                    </div>
                    <div>
                        <small>Interview / Progress Rate</small>
                        <strong className="tabular-nums">{responseRate}%</strong>
                    </div>
                </div>

                <div className="insight-item">
                    <div className="insight-icon green">
                        <CheckCircleIcon size={16} />
                    </div>
                    <div>
                        <small>Selection Rate</small>
                        <strong className="tabular-nums">{offerRate}%</strong>
                    </div>
                </div>
            </div>

            {/* Charts Section */}
            <div className="dashboard-charts">
                <div className="dashboard-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Application Status</h3>
                            <p className="panel-description">
                                Hover a slice or click a status to filter
                            </p>
                        </div>
                    </div>

                    <div className="chart-container">
                        <div className="svg-donut-wrapper">
                            <svg
                                viewBox="0 0 180 180"
                                className="svg-donut"
                                role="img"
                                aria-label="Application status distribution chart"
                            >
                                <circle
                                    cx="90"
                                    cy="90"
                                    r={radius}
                                    fill="none"
                                    stroke="var(--border)"
                                    strokeWidth="22"
                                />
                                {donutSegments.map(seg => {
                                    const isDimmed = hoveredStatus && hoveredStatus !== seg.key;
                                    const isActive = hoveredStatus === seg.key;
                                    return (
                                        <circle
                                            key={seg.key}
                                            cx="90"
                                            cy="90"
                                            r={radius}
                                            fill="none"
                                            stroke={seg.color}
                                            strokeWidth={isActive ? 26 : 22}
                                            strokeDasharray={seg.strokeDasharray}
                                            strokeDashoffset={seg.strokeDashoffset}
                                            strokeLinecap="butt"
                                            className="donut-segment"
                                            style={{
                                                opacity: isDimmed ? 0.35 : 1,
                                                transform: "rotate(-90deg)",
                                                transformOrigin: "90px 90px"
                                            }}
                                            onMouseEnter={() => setHoveredStatus(seg.key)}
                                            onMouseLeave={() => setHoveredStatus(null)}
                                            onClick={() => handleCardClick(seg.key)}
                                        />
                                    );
                                })}
                            </svg>

                            <div className="donut-center">
                                <h2 className="tabular-nums">{centerCount}</h2>
                                <span>{centerLabel}</span>
                            </div>
                        </div>

                        <div className="chart-legend">
                            {STATUS_META.map(meta => {
                                const count = statusCounts[meta.key];
                                const isActive = hoveredStatus === meta.key;
                                return (
                                    <button
                                        type="button"
                                        key={meta.key}
                                        className={`legend-item ${isActive ? "active" : ""}`}
                                        onMouseEnter={() => setHoveredStatus(meta.key)}
                                        onMouseLeave={() => setHoveredStatus(null)}
                                        onClick={() => handleCardClick(meta.key)}
                                    >
                                        <span
                                            className="legend-dot"
                                            style={{ backgroundColor: meta.color }}
                                        />
                                        <span className="legend-label">{meta.key}</span>
                                        <strong className="tabular-nums">{count}</strong>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <div className="dashboard-panel">
                    <div className="panel-heading">
                        <div>
                            <h3>Application Progress</h3>
                            <p className="panel-description">
                                Click any stage to inspect matching applications
                            </p>
                        </div>
                    </div>

                    <div className="progress-list">
                        {STATUS_META.map(meta => {
                            const count = statusCounts[meta.key];
                            const pct = getPercentage(count);
                            return (
                                <button
                                    type="button"
                                    className="progress-item"
                                    key={meta.key}
                                    onMouseEnter={() => setHoveredStatus(meta.key)}
                                    onMouseLeave={() => setHoveredStatus(null)}
                                    onClick={() => handleCardClick(meta.key)}
                                >
                                    <div className="progress-heading">
                                        <span className="progress-stage">
                                            <span
                                                className="legend-dot"
                                                style={{ backgroundColor: meta.color }}
                                            />
                                            {meta.key}
                                        </span>
                                        <span className="progress-meta tabular-nums">
                                            {count} {count === 1 ? "job" : "jobs"} · <strong>{pct}%</strong>
                                        </span>
                                    </div>

                                    <div className="progress-track">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: `${pct}%`,
                                                backgroundColor: meta.color
                                            }}
                                        />
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Recent Applications */}
            <div className="dashboard-panel recent-panel">
                <div className="recent-heading">
                    <div>
                        <h3>Recent Applications</h3>
                        <p className="panel-description">
                            Your latest tracked opportunities
                        </p>
                    </div>

                    {total > 0 && (
                        <button
                            type="button"
                            className="view-all-btn"
                            onClick={() => handleCardClick("All")}
                        >
                            <span>View all ({total})</span>
                            <ArrowRightIcon size={14} />
                        </button>
                    )}
                </div>

                {recentJobs.length === 0 ? (
                    <div className="empty-state-box">
                        <div className="empty-icon">
                            <BriefcaseIcon size={24} />
                        </div>
                        <h4>No applications tracked yet</h4>
                        <p>Start building your career pipeline by adding your first job application.</p>
                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() => onNavigate?.("Add Application")}
                        >
                            <PlusIcon size={16} />
                            Add Your First Job
                        </button>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="recent-table">
                            <thead>
                                <tr>
                                    <th>Company</th>
                                    <th>Job Role</th>
                                    <th>Location</th>
                                    <th>Applied Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentJobs.map(job => {
                                    const avatar = getCompanyAvatar(job.companyName);
                                    return (
                                        <tr
                                            key={job.id}
                                            className="recent-row"
                                            onClick={() => handleCardClick(job.status)}
                                        >
                                            <td>
                                                <div className="company-cell">
                                                    <span
                                                        className="company-avatar"
                                                        style={{ background: avatar.gradient }}
                                                    >
                                                        {avatar.initials}
                                                    </span>
                                                    <span className="company-name">
                                                        {job.companyName}
                                                    </span>
                                                </div>
                                            </td>
                                            <td>{job.jobRole}</td>
                                            <td>{job.location}</td>
                                            <td className="tabular-nums">
                                                {formatDisplayDate(job.appliedDate)}
                                            </td>
                                            <td>
                                                <span
                                                    className={`status-badge ${(job.status || "applied").toLowerCase()}`}
                                                >
                                                    {job.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Dashboard;
