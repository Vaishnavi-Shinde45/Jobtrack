import { DashboardIcon, ListIcon, PlusIcon } from "./Icons";
import "./Sidebar.css";

function Sidebar({ activePage, setActivePage, jobCount = 0 }) {
    const menuItems = [
        {
            name: "Dashboard",
            icon: <DashboardIcon size={16} />
        },
        {
            name: "Applications",
            icon: <ListIcon size={16} />,
            badge: jobCount
        },
        {
            name: "Add Application",
            icon: <PlusIcon size={16} />
        }
    ];

    return (
        <nav className="sidebar" aria-label="Primary navigation">
            <div className="sidebar-inner">
                <div className="sidebar-menu" role="tablist">
                    {menuItems.map(item => {
                        const isActive = activePage === item.name;
                        return (
                            <button
                                key={item.name}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                className={`sidebar-item ${isActive ? "active" : ""}`}
                                onClick={() => setActivePage(item.name)}
                            >
                                <span className="sidebar-icon">{item.icon}</span>
                                <span className="sidebar-label">{item.name}</span>
                                {typeof item.badge === "number" && (
                                    <span className="sidebar-badge tabular-nums">
                                        {item.badge}
                                    </span>
                                )}
                                {isActive && (
                                    <span className="active-indicator" aria-hidden="true" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
}

export default Sidebar;
