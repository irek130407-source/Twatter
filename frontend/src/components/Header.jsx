import React from 'react'
import { NavLink } from 'react-router'

function Header() {
    return (
        <>
            <header>
                <div>
                    <figure><img src="./twatter-logo.svg" alt="logo" /></figure>
                    <h1>Твабуга</h1>
                </div>
                <nav>
                    <ul>
                        <li><NavLink to={'/'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Home</NavLink></li>
                        <li><NavLink to={'/register'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Register</NavLink></li>
                        <li><NavLink to={'/login'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Login</NavLink></li>
                    </ul>
                </nav>
                <div>
                    
                </div>
            </header>
        </>
    )
}

export default Header
