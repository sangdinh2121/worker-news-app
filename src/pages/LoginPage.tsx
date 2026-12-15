import {Navigate, useLocation, useNavigate} from 'react-router-dom'
import AuthForm from '../component/AuthForm'
import {useAuth} from '../hooks/authContext'

export default function LoginPage() {
    const {user} = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const from = (location.state as { from?: string } | null)?.from ?? '/'

    if (user) {
        return <Navigate to={from} replace/>
    }

    return (
        <div className="mx-auto" style={{maxWidth: 420}}>
            <div className="card border-0 bg-body-tertiary">
                <div className="card-body p-4">
                    <h2 className="h4 fw-bold mb-4">Đăng nhập để tiếp tục</h2>
                    <AuthForm onSuccess={() => navigate(from, {replace: true})}/>
                </div>
            </div>
        </div>
    )
}