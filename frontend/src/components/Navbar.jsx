import { useEffect, useRef, useState } from "react";
import { CloseIcon, MoonIcon, PlusIcon, SunIcon } from "./Icons";
import "./Navbar.css";

function Navbar({ theme, onToggleTheme, onQuickAdd, onLogoClick }) {
    const [userName, setUserName] = useState(
        () => localStorage.getItem("jobtrack_user_name") || ""
    );

    const [showProfile, setShowProfile] = useState(false);
    const [editName, setEditName] = useState(userName);
    const profileRef = useRef(null);

    useEffect(() => {
        localStorage.setItem("jobtrack_user_name", userName);
    }, [userName]);

    // Close profile popover on outside click or Escape key
    useEffect(() => {
        if (!showProfile) return;

        const handleOutsideClick = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setShowProfile(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") setShowProfile(false);
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [showProfile]);

    const [greeting] = useState(() => {
        const hour = new Date().getHours();
        return hour < 12
            ? "Good morning"
            : hour < 17
                ? "Good afternoon"
                : "Good evening";
    });

    const getInitials = (name) => {
        if (!name.trim()) return "U";
        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part[0].toUpperCase())
            .join("");
    };

    const handleSaveProfile = (e) => {
        e.preventDefault();
        const cleanedName = editName.trim();
        if (!cleanedName) return;
        setUserName(cleanedName);
        setShowProfile(false);
    };

    const handleProfileClick = () => {
        setEditName(userName);
        setShowProfile(previous => !previous);
    };

    return (
        <header className="navbar">
            <button
                type="button"
                className="navbar-brand"
                onClick={onLogoClick}
                aria-label="Go to Dashboard"
            >
                <div className="brand-icon">
                    <span>J</span>
                </div>
                <div className="brand-text">
                    <h2>JobTrack</h2>
                    <small>Career Pipeline</small>
                </div>
            </button>

            <div className="navbar-right">
                <button
                    type="button"
                    className="nav-quick-add"
                    onClick={onQuickAdd}
                >
                    <PlusIcon size={15} />
                    <span>Add Job</span>
                </button>

                <button
                    type="button"
                    className="theme-toggle-btn"
                    onClick={onToggleTheme}
                    aria-label={
                        theme === "light"
                            ? "Switch to dark mode"
                            : "Switch to light mode"
                    }
                    title={theme === "light" ? "Dark mode" : "Light mode"}
                >
                    {theme === "light" ? <MoonIcon size={17} /> : <SunIcon size={17} />}
                </button>

                <div className="nav-divider" aria-hidden="true" />

                <div className="welcome-message">
                    <span>{greeting},</span>
                    <strong>{userName || "Welcome"}</strong>
                </div>

                <div className="profile-container" ref={profileRef}>
                    <button
                        type="button"
                        className="profile-avatar"
                        onClick={handleProfileClick}
                        aria-label="Open profile settings"
                        aria-expanded={showProfile}
                    >
                        {getInitials(userName)}
                    </button>

                    {showProfile && (
                        <div className="profile-dropdown" role="dialog" aria-label="Profile settings">
                            <div className="profile-dropdown-heading">
                                <h3>Your Profile</h3>
                                <button
                                    type="button"
                                    className="profile-close"
                                    onClick={() => setShowProfile(false)}
                                    aria-label="Close profile menu"
                                >
                                    <CloseIcon size={16} />
                                </button>
                            </div>

                            <div className="profile-preview">
                                <div className="profile-large-avatar">
                                    {getInitials(userName)}
                                </div>
                                <div className="profile-preview-meta">
                                    <strong>{userName || "Your Name"}</strong>
                                    <span>JobTrack Member</span>
                                </div>
                            </div>

                            <form onSubmit={handleSaveProfile}>
                                <label htmlFor="profileName">Display Name</label>
                                <input
                                    id="profileName"
                                    type="text"
                                    placeholder="Enter your name"
                                    value={editName}
                                    onChange={e => setEditName(e.target.value)}
                                    maxLength={50}
                                    autoFocus
                                    required
                                />
                                <button
                                    type="submit"
                                    className="save-profile-btn"
                                    disabled={!editName.trim()}
                                >
                                    Save Profile
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

export default Navbar;
