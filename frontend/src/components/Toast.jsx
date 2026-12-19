import { useEffect } from "react";
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from "./Icons";
import "./Toast.css";

function Toast({ message, type = "success", onClose }) {
    useEffect(() => {
        if (!message) return;

        const timer = setTimeout(() => {
            onClose();
        }, 3800);

        return () => clearTimeout(timer);
    }, [message, type, onClose]);

    if (!message) return null;

    const isSuccess = type === "success";

    return (
        <div
            key={`${type}-${message}`}
            className={`toast-message ${type}`}
            role={isSuccess ? "status" : "alert"}
            aria-live="polite"
        >
            <div className="toast-icon">
                {isSuccess ? <CheckCircleIcon size={18} /> : <AlertCircleIcon size={18} />}
            </div>

            <div className="toast-content">
                <strong>{isSuccess ? "Success" : "Action failed"}</strong>
                <p>{message}</p>
            </div>

            <button
                type="button"
                className="toast-close"
                onClick={onClose}
                aria-label="Close notification"
            >
                <CloseIcon size={15} />
            </button>

            <div className="toast-progress" aria-hidden="true" />
        </div>
    );
}

export default Toast;
