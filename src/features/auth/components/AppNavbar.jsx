import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import './app-navbar.scss'

const AppNavbar = () => {
    const { user, loading, handleLogout } = useAuth()
    const [ menuOpen, setMenuOpen ] = useState(false)
    const wrapRef = useRef(null)

    useEffect(() => {
        if (!menuOpen) return

        const onPointerDown = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setMenuOpen(false)
            }
        }

        document.addEventListener('pointerdown', onPointerDown)
        return () => document.removeEventListener('pointerdown', onPointerDown)
    }, [ menuOpen ])

    if (loading || !user) {
        return null
    }

    const onLogout = async () => {
        setMenuOpen(false)
        await handleLogout()
    }

    return (
        <header className='app-navbar' role='banner'>
            <Link to='/' className='app-navbar__brand'>
                Interview AI
            </Link>

            <div className='app-navbar__account' ref={wrapRef}>
                <button
                    type='button'
                    className='app-navbar__trigger'
                    aria-expanded={menuOpen}
                    aria-haspopup='true'
                    onClick={() => setMenuOpen(o => !o)}
                >
                    Account
                    <span className={`app-navbar__chevron ${menuOpen ? 'app-navbar__chevron--open' : ''}`} aria-hidden>
                        <svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round'><polyline points='6 9 12 15 18 9' /></svg>
                    </span>
                </button>

                {menuOpen && (
                    <div className='app-navbar__dropdown' role='menu'>
                        <p className='app-navbar__dropdown-title'>Account</p>
                        <div className='app-navbar__field'>
                            <span className='app-navbar__label'>Username</span>
                            <span className='app-navbar__value'>{user.username}</span>
                        </div>
                        <div className='app-navbar__field'>
                            <span className='app-navbar__label'>Email</span>
                            <span className='app-navbar__value'>{user.email}</span>
                        </div>
                        <button
                            type='button'
                            className='app-navbar__logout'
                            role='menuitem'
                            disabled={loading}
                            onClick={onLogout}
                        >
                            Log out
                        </button>
                    </div>
                )}
            </div>
        </header>
    )
}

export default AppNavbar
