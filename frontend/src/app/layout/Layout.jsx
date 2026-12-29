import { useEffect } from 'react'
import { NavLink, Outlet } from 'react-router'
import { axiosinstance } from '../../shared/axiosInstance/axiosInstance'

function Layout() {
    useEffect(() => {
        axiosinstance.post('/api/auth/login', { email: 'boris@example.com', password: 'user123' }).then((data) => {
            localStorage.setItem('user', JSON.stringify(data.data.user))
            localStorage.setItem('accessToken', data.data.accessToken)
            localStorage.setItem('refreshToken', data.data.refreshToken)
        })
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
