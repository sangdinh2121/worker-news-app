import {createContext, useContext} from 'react'
import type {AuthUser} from '../services/commentsService'

export interface AuthContextValue {
    user: AuthUser | null
    token: string | null
    authError: string | null
    setAuthError: (message: string | null) => void
    saveSession: (session: { token: string; user: AuthUser }) => void
    logout: (message?: string | null) => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) throw new Error('useAuth phải được dùng bên trong AuthProvider.')
    return context
}