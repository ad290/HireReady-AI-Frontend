import { useAuth } from '../hooks/useAuth'
import { Navigate } from 'react-router'
import React from 'react'

/**
 * Renders children only when there is no authenticated user.
 * Redirects to home when already logged in (e.g. user hit browser Back to /login).
 */
const GuestOnly = ({ children }) => {
    const { loading, user } = useAuth()

    if (loading) {
        return (
            <main>
                <h1>Loading...</h1>
            </main>
        )
    }

    if (user) {
        return <Navigate to="/" replace />
    }

    return children
}

export default GuestOnly
