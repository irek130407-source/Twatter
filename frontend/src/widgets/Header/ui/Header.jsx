import React from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../../../features/AuthProvider/context/AuthContext'
import '../style/header.scss'
import UserIcon from '../../../shared/UserIcon/UsereIcon'

function Header() {
    const { logOut, user } = useAuth()
    const navigate = useNavigate()
    console.log(user);
    

    return (
        <>
            <header className='header'>
                <div className="header__container">
                    <div className='header__logo'>
                        <figure className='header__logo__icon'><img src="./twatter-logo.svg" alt="logo" /></figure>
                        <h1 className='header__logo__title'>Твабуга</h1>
                    </div>
                    <nav className='nav-bar'>
                        <ul className='nav-bar__list'>
                            <li><NavLink to={'/'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Home</NavLink></li>
                            {
                                user?.role === 'guest' && (
                                    <>
                                        <li><NavLink to={'/register'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Register</NavLink></li>
                                        <li><NavLink to={'/login'} className={({ isActive }) => (isActive ? 'nav-link nav-link_active' : 'nav-link')}>Login</NavLink></li>
                                    </>
                                )
                            }
                        </ul>
                    </nav>
                    <div className='profile-bar'>
                        {
                            user?.role === 'user' ? (
                                <>
                                    <button className='logout' onClick={() => logOut()}>Выйти</button>
                                    <figure className='profile-bar__icon' onClick={() => navigate('/profile')}>
                                        <img src="./user.svg" alt="user" />
                                    </figure>
                                </>
                            ) : (
                                <>
                                    <UserIcon />
                                </>
                            )
                        }

                    </div>
                </div>
            </header>
        </>
    )
}

export default Header
