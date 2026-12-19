const iconProps = (size = 18, className = "") => ({
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    className,
    "aria-hidden": "true"
});

export const DashboardIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </svg>
);

export const ListIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M8 6h13" />
        <path d="M8 12h13" />
        <path d="M8 18h13" />
        <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
        <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
        <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
    </svg>
);

export const KanbanIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <rect x="3" y="4" width="5" height="16" rx="1.2" />
        <rect x="10" y="4" width="5" height="11" rx="1.2" />
        <rect x="17" y="4" width="4" height="14" rx="1.2" />
    </svg>
);

export const PlusIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M12 5v14" />
        <path d="M5 12h14" />
    </svg>
);

export const BriefcaseIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <path d="M2 13h20" />
    </svg>
);

export const BuildingIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M9 22v-4h6v4" />
        <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
    </svg>
);

export const SendIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
    </svg>
);

export const CalendarIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
);

export const CheckCircleIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 12 2 2 4-4" />
    </svg>
);

export const XCircleIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-6 6M9 9l6 6" />
    </svg>
);

export const AlertCircleIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v4M12 16h.01" />
    </svg>
);

export const SearchIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
    </svg>
);

export const MapPinIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
    </svg>
);

export const EditIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
);

export const TrashIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M3 6h18" />
        <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
);

export const DownloadIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <path d="m7 10 5 5 5-5" />
        <path d="M12 15V3" />
    </svg>
);

export const SunIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
);

export const MoonIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
);

export const CloseIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M18 6 6 18M6 6l12 12" />
    </svg>
);

export const ArrowRightIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M5 12h14" />
        <path d="m12 5 7 7-7 7" />
    </svg>
);

export const RefreshIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
        <path d="M8 16H3v5" />
    </svg>
);

export const ClipboardIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M9 12h6M9 16h4" />
    </svg>
);

export const TrendingUpIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="m22 7-8.5 8.5-5-5L2 17" />
        <path d="M16 7h6v6" />
    </svg>
);

export const LayersIcon = ({ size, className }) => (
    <svg {...iconProps(size, className)}>
        <path d="m12 2 10 5-10 5L2 7Z" />
        <path d="m2 17 10 5 10-5" />
        <path d="m2 12 10 5 10-5" />
    </svg>
);
