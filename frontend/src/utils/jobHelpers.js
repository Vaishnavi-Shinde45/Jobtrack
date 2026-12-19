const AVATAR_GRADIENTS = [
    "linear-gradient(135deg, #2563eb, #4f46e5)",
    "linear-gradient(135deg, #0891b2, #2563eb)",
    "linear-gradient(135deg, #059669, #0d9488)",
    "linear-gradient(135deg, #d97706, #ea580c)",
    "linear-gradient(135deg, #7c3aed, #db2777)",
    "linear-gradient(135deg, #4f46e5, #0ea5e9)"
];

export function getCompanyAvatar(name = "") {
    const clean = name.trim();
    const initials = clean
        ? clean
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0].toUpperCase())
            .join("")
        : "?";

    let hash = 0;
    for (let i = 0; i < clean.length; i += 1) {
        hash = clean.charCodeAt(i) + ((hash << 5) - hash);
    }

    const gradient = AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
    return { initials, gradient };
}

export function formatDisplayDate(date) {
    if (!date) return "—";
    const parsed = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}
