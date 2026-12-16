import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AuthContext } from "./AuthContext";
import { authApi } from "../api/axios";


// ye actual kaam krta hai aur check krta hai ki kaun sa user hai.

export const AuthProvider = ({ children }) => {
    const { pathname } = useLocation();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const setAuthenticatedUser = (authenticatedUser) => {
        setUser(authenticatedUser);
        setLoading(false);
    };

    const checkAuth = () => {
        return authApi.get("/me")
            .then((res) => {
                setUser(res.data);
                return res.data;
            })
            .catch((err) => {
                setUser(null);

                if (![401, 403].includes(err.response?.status)) {
                    console.error(err);
                }

                return null;
            })
            .finally(() => {
                setLoading(false);
            });
    };
    useEffect(() => {
        if (["/home", "/resume"].includes(pathname) && !user) {
            checkAuth();
        }
    }, [pathname, user]);

    return (
        // yaha pe authProvider AuthContext ko ye saari info share krega jisse wo aage info deliver krega.
        <AuthContext.Provider value={{ user, setUser, loading, checkAuth, setAuthenticatedUser }}>
            {children}
        </AuthContext.Provider>
    );
};
