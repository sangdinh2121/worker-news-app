import {useCallback, useEffect, useMemo, useState} from 'react'
import type {ReactNode} from 'react'
import {AuthContext} from './authContext'
import type {AuthUser} from '../services/commentsService'

// ... dán AUTH_SESSION_KEY, isAuthUser, isTokenExpired, readAuthSession ở đây ...
const AUTH_SESSION_KEY = 'worker-news-comment-session'

function isAuthUser(value: unknown): value is AuthUser {
    return typeof value === 'object' && value !== null &&
        'id' in value && typeof value.id === 'number' &&
        'username' in value && typeof value.username === 'string' &&
        'fullName' in value && typeof value.fullName === 'string'
}

function isTokenExpired(token: string): boolean {
    try {
        const payload = token.split('.')[1]
        if (!payload) return true
        const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
        const json = JSON.parse(atob(normalized))
        return typeof json.exp !== 'number' || json.exp * 1000 <= Date.now()
    } catch {
        return true
    }
}

function readAuthSession(): {
    session: { token: string; user: AuthUser } | null
    error: string | null
} {
    try {
        const storedSession = sessionStorage.getItem(AUTH_SESSION_KEY)
        if (!storedSession) return {session: null, error: null}

        const value: unknown = JSON.parse(storedSession)
        if (
            typeof value === 'object' && value !== null &&
            'token' in value && typeof value.token === 'string' &&
            'user' in value && isAuthUser(value.user)
        ) {
            if (isTokenExpired(value.token)) {
                sessionStorage.removeItem(AUTH_SESSION_KEY)
                return {
                    session: null,
                    error: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
                }
            }
            return {
                session: {token: value.token, user: value.user},
                error: null,
            }
        }

        sessionStorage.removeItem(AUTH_SESSION_KEY)
        return {session: null, error: 'Phiên đăng nhập đã lưu không hợp lệ. Vui lòng đăng nhập lại.'}
    } catch {
        return {session: null, error: 'Không thể khôi phục phiên đăng nhập trong trình duyệt.'}
    }
}

export function AuthProvider({children}: { children: ReactNode }) {
    const [initial] = useState(readAuthSession)
    const [session, setSession] = useState(initial.session)
    const [authError, setAuthError] = useState<string | null>(initial.error)

    const logout = useCallback((message: string | null = null) => {
        try {
            sessionStorage.removeItem(AUTH_SESSION_KEY)
        } catch {
            message = 'Không thể xóa phiên đăng nhập khỏi trình duyệt.'
        }
        setSession(null)
        setAuthError(message)
    }, [])

    const saveSession = useCallback((next: { token: string; user: AuthUser }) => {
        setSession(next)
        try {
            sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(next))
            setAuthError(null)
        } catch {
            setAuthError('Đăng nhập thành công nhưng không thể lưu phiên trong trình duyệt.')
        }
    }, [])

    const token = session?.token ?? null
    useEffect(() => {
        if (!token) return
        const check = () => {
            if (isTokenExpired(token)) logout('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
        }
        check()
        const timer = window.setInterval(check, 30_000)
        return () => window.clearInterval(timer)
    }, [token, logout])

    const value = useMemo(() => ({
        user: session?.user ?? null,
        token,
        authError,
        setAuthError,
        saveSession,
        logout,
    }), [session, token, authError, saveSession, logout])

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}