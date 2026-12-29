import React from 'react'
import { useAuth } from '../AuthProvider/context/AuthContext'
import { Navigate } from 'react-router'

function Guard({ accessRoles, children }) {
    const { user } = useAuth()

    if (!accessRoles.includes(user.role)) {
        return <Navigate to={'/'} replace></Navigate>
    }
    
    return <>{ children }</>
}

export default Guard
