import {useFavorites} from '../hooks/favoritesContext'
import {useAuth} from "../hooks/authContext.ts";
import {Link, useLocation} from "react-router-dom";


interface Props {
    articleId: number
}


export default function FavoriteButton({articleId}: Props) {
    const {isFavorite, toggleFavorite} = useFavorites()
    const favorite = isFavorite(articleId)
    const {user} = useAuth()
    const location = useLocation()

    if (!user) {
        return (
            <Link to="/login" state={{from: location.pathname}} className="btn btn-sm btn-outline-secondary rounded-pill px-3">
                Đăng nhập để lưu
            </Link>
        )
    }
    return (
        <button
            className={`btn btn-sm rounded-pill px-3 ${favorite ? 'btn-danger' : 'btn-outline-danger'}`}
            type="button"
            aria-pressed={favorite}
            aria-label={favorite ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
            onClick={() => toggleFavorite(articleId)}
        >
            {favorite ? 'Bỏ lưu' : 'Lưu tin'}
        </button>
    )
}
