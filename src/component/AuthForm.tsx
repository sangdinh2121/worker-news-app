import {useState} from 'react'
import {login, register} from '../services/commentsService'
import {useAuth} from '../hooks/authContext'

type AuthMode = 'login' | 'register'

interface Props {
    onSuccess?: () => void
}

export default function AuthForm({onSuccess}: Props) {
    const {authError, setAuthError, saveSession} = useAuth()
    const [mode, setMode] = useState<AuthMode>('login')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [fullName, setFullName] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event: { preventDefault: () => void }) {
        event.preventDefault()
        setAuthError(null)
        setIsSubmitting(true)
        try {
            const result = mode === 'login'
                ? await login(username, password)
                : await register(username, password, fullName)
            saveSession(result)
            setPassword('')
            onSuccess?.()
        } catch (error) {
            setAuthError(error instanceof Error ? error.message : 'Không thể xác thực tài khoản.')
        } finally {
            setIsSubmitting(false)
        }
    }

    function switchMode(next: AuthMode) {
        setMode(next)
        setAuthError(null)
    }

    return (
        <div>
            <div className="btn-group mb-3" role="group" aria-label="Chọn đăng nhập hoặc đăng ký">
                <button type="button"
                        className={`btn ${mode === 'login' ? 'btn-danger' : 'btn-outline-danger'}`}
                        onClick={() => switchMode('login')}>
                    Đăng nhập
                </button>
                <button type="button"
                        className={`btn ${mode === 'register' ? 'btn-danger' : 'btn-outline-danger'}`}
                        onClick={() => switchMode('register')}>
                    Đăng ký
                </button>
            </div>

            <form onSubmit={handleSubmit}>
                {mode === 'register' && (
                    <div className="mb-3">
                        <label htmlFor="auth-full-name" className="form-label">Họ tên</label>
                        <input id="auth-full-name" className="form-control" autoComplete="name"
                               maxLength={100} value={fullName}
                               onChange={(e) => setFullName(e.target.value)} required/>
                    </div>
                )}
                <div className="mb-3">
                    <label htmlFor="auth-username" className="form-label">Tên đăng nhập</label>
                    <input id="auth-username" className="form-control" autoComplete="username"
                           minLength={3} maxLength={30} value={username}
                           onChange={(e) => setUsername(e.target.value)} required/>
                </div>
                <div className="mb-3">
                    <label htmlFor="auth-password" className="form-label">Mật khẩu</label>
                    <input id="auth-password" className="form-control" type="password"
                           autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                           minLength={6} value={password}
                           onChange={(e) => setPassword(e.target.value)} required/>
                </div>
                <button className="btn btn-danger" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
                </button>
            </form>

            {authError && <p className="alert alert-danger mt-3 mb-0" role="alert">{authError}</p>}
        </div>
    )
}