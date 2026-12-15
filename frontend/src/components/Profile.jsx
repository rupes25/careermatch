import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import "./Profile.css";

const Profile = () => {

    const { user } = useContext(AuthContext);
    const [isOpen, setIsOpen] = useState(false);

    if (!user) return null;

    return (
        <div className="profile-container">

            {/* Profile Icon */}
            <button
                type="button"
                className="profile-icon"
                onClick={() => setIsOpen(prev => !prev)}
                aria-label="User profile"
                aria-expanded={isOpen}
            >
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
                </svg>
            </button>

            {/* Profile Dropdown */}
            {isOpen && (
                <div className="profile-dropdown">

                    <div className="profile-user-info">

                        <div className="profile-avatar">
                            {user.fullName?.charAt(0).toUpperCase()}
                        </div>

                        <div className="profile-details">
                            <h4>{user.fullName}</h4>
                            <p>{user.email}</p>
                        </div>

                    </div>

                    <div className="profile-divider" />

                    <span className="profile-account-label">
                        Personal account
                    </span>

                </div>
            )}

        </div>
    );
};

export default Profile;