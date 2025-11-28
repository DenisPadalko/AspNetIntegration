import React, { createContext, useEffect, useState } from 'react';
import jwtDecode from 'jwt-decode';
import axios from '../api/axios';

export const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const [user, setUser] = useState(() => {
        const t = localStorage.getItem('token');
        if (!t) return null;
        try {
            const d = jwtDecode(t);
            const username =
                d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
                d['unique_name'] ||
                d['sub'] ||
                d.name;
            const role =
                d['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
                d.role ||
                d['roles'];
            const id =
                d['id'] ||
                d['Id'] ||
                d['userid'] ||
                d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
            return { id, username, role };
        } catch {
            return null;
        }
    });

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token);
            try {
                const d = jwtDecode(token);
                const username =
                    d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ||
                    d['unique_name'] ||
                    d['sub'] ||
                    d.name;
                const role =
                    d['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
                    d.role ||
                    d['roles'];
                const id =
                    d['id'] ||
                    d['Id'] ||
                    d['userid'] ||
                    d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'];
                setUser({ id, username, role });
            } catch {
                setUser(null);
            }
        } else {
            localStorage.removeItem('token');
            setUser(null);
        }
    }, [token]);

    const login = ({ token, role, id }) => {
        setToken(token);
        setUser(prev => ({ ...prev, role, id }));
    };

    const logout = () => {
        setToken(null);
    };

    const fetchProfile = async () => {
        try {
            const res = await axios.get('/user/me');
            return res.data;
        } catch {
            return null;
        }
    };

    return (
        <AuthContext.Provider value={{ token, user, login, logout, fetchProfile }}>
            {children}
        </AuthContext.Provider>
    );
}
