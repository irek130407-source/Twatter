import React, { useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { authStorage } from "../../../shared/lib/storage/authStorage";
import { useNavigate } from "react-router";

function AuthProvider({ children }) {
    const [user, setUser] = useState(authStorage.getUser)
    const navigate = useNavigate()

    useEffect(() => {
        setUser(() => authStorage.getUser())
    }, [])

    const setActualyUser = (user) => {
        if (user.name && user.email && user.id) {
            user.role = 'user'
        }

        authStorage.setUser(user)
        setUser(user)
    }

    const logOut = async () => {
        authStorage.clear()
        setActualyUser({ role: 'guest' })
        navigate('/')
    }

    const value = {
        logOut,
        setActualyUser,
        user
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider;
