import React, { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import axios from 'axios'

function Layout() {
    useEffect(() => {
        axios.post('')
    }, [])
    
    return (
        <>
            <header>
                <nav>
                    <ul>
                        <li><NavLink to={'/'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Home</NavLink></li>
                        <li><NavLink to={'/register'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Register</NavLink></li>
                        <li><NavLink to={'/login'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Login</NavLink></li>
                    </ul>
                </nav>
            </header>
            <main>
                <Outlet />
            </main>
        </>
    )
}

export default Layout
