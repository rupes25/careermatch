import { useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { authApi } from "../api/axios";


// ye actual kaam krta hai aur check krta hai ki kaun sa user hai.

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = () => {
        return authApi.get("/me")
            .then((res) => {
                setUser(res.data);
            })
            .catch(() => {
                setUser(null);
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        checkAuth();
    }, []);

    return (
        // yaha pe authProvider AuthContext ko ye saari info share krega jisse wo aage info deliver krega.
        <AuthContext.Provider value={{ user, setUser, loading, checkAuth }}>   
            {children}
        </AuthContext.Provider>
    );
};