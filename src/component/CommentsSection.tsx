import {useEffect, useState} from 'react'
import {
    createArticleComment,
    getArticleComments,
    AuthSessionExpiredError, deleteArticleComment,
} from '../services/commentsService'
import type {ArticleComment} from '../services/commentsService'
import {useAuth} from "../hooks/authContext.ts";
import AuthForm from "./AuthForm.tsx";

interface Props {
    articleId: number
}
export default function CommentsSection({articleId}: Props) {
    const [comments, setComments] = useState<ArticleComment[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [commentError, setCommentError] = useState<string | null>(null)
    const [content, setContent] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const commentCount = comments.length
    const {user, token, logout} = useAuth()

    useEffect(() => {
        let isActive = true

        getArticleComments(articleId)
            .then((loadedComments) => {
                if (isActive) setComments(loadedComments)
            })
            .catch((error: unknown) => {
                if (isActive) {
                    setLoadError(error instanceof Error ? error.message : 'Không thể tải bình luận.')
                }
            })
            .finally(() => {
                if (isActive) setIsLoading(false)
            })

        return () => {
            isActive = false
        }
    }, [articleId])
    async function handleCommentSubmit(event: { preventDefault: () => void }) {
        event.preventDefault()
        if (!token) return

        setCommentError(null)
        setIsSubmitting(true)
        try {
            const comment = await createArticleComment(articleId, content, token)
            setComments((current) => [...current, comment])
            setContent('')
        } catch (error) {
            if (error instanceof AuthSessionExpiredError) {
                logout(error.message)
            } else {
            setCommentError(error instanceof Error ? error.message : 'Không thể gửi bình luận.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }
    async function handleDelete(commentId: number) {
        if (!token) return
        if (!window.confirm('Bạn có chắc muốn xóa bình luận này?')) return
        setCommentError(null)
        try {
            await deleteArticleComment(commentId, token)
            setComments((current) => current.filter((c) => c.id !== commentId))
        } catch (error) {
            if (error instanceof AuthSessionExpiredError) logout(error.message)
            else setCommentError(error instanceof Error ? error.message : 'Không thể xóa bình luận.')
        }
    }

    return (
        <section className="comments-section mx-auto mt-5" aria-labelledby="comments-heading">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-4">
                <h2 id="comments-heading" className="h4 fw-bold mb-0">Bình luận</h2>
                <span className="badge rounded-pill bg-body-secondary text-body border">{commentCount}</span>
            </div>

            {isLoading && (
                <p className="text-muted py-3" role="status">
                    <span className="spinner-border spinner-border-sm text-danger me-2" aria-hidden="true"/>
                    Đang tải bình luận...
                </p>
            )}
            {loadError && <p className="alert alert-danger" role="alert">{loadError}</p>}
            {!isLoading && !loadError && comments.length === 0 && (
                <div className="comments-section__empty rounded-3 bg-body-tertiary text-center p-4 mb-4">
                    <p className="fw-semibold mb-1">Chưa có bình luận nào</p>
                    <p className="text-muted small mb-0">Hãy là người đầu tiên chia sẻ ý kiến về bài viết này.</p>
                </div>
            )}
            {comments.length > 0 && (
                <ul className="list-unstyled d-flex flex-column gap-3 mb-4">
                    {comments.map((comment) => (
                        <li key={comment.id} className="comments-section__item rounded-3 border bg-body p-3 p-md-4">
                            <div className="d-flex flex-wrap justify-content-between gap-2 mb-2">
                                <div className="d-flex align-items-center gap-2">
                                    <span
                                        className="comments-section__avatar rounded-circle bg-danger-subtle text-danger fw-bold d-inline-flex align-items-center justify-content-center"
                                        aria-hidden="true">
                                        {comment.author.trim().charAt(0).toUpperCase()}
                                    </span>
                                    <strong>{comment.author}</strong>
                                </div>
                                <time className="text-muted small" dateTime={comment.createdAt}>
                                    {new Date(comment.createdAt).toLocaleString('vi-VN')}
                                </time>
                                {user?.id === comment.userId && (
                                    <button className="btn btn-link btn-sm text-danger p-0" type="button"
                                            onClick={() => handleDelete(comment.id)}>
                                        Xóa
                                    </button>
                                )}
                            </div>
                            <p className="mb-0" style={{whiteSpace: 'pre-line'}}>{comment.content}</p>
                        </li>
                    ))}
                </ul>
            )}

            {user && token ? (
                <div className="comments-section__form card border-0 bg-body-tertiary">
                    <div className="card-body p-3 p-md-4">
                        <p className="text-muted small mb-3">Đang đăng nhập với tên <strong
                            className="text-body">{user.fullName}</strong>.</p>
                        <form onSubmit={handleCommentSubmit}>
                            <label htmlFor="article-comment" className="form-label">Viết bình luận</label>
                            <textarea
                                id="article-comment"
                                className="form-control mb-2"
                                rows={4}
                                maxLength={1000}
                                value={content}
                                onChange={(event) => setContent(event.target.value)}
                                required
                                aria-describedby="comment-length"
                            />
                            <div className="d-flex justify-content-between align-items-center gap-3">
                                <small id="comment-length" className="text-muted">{content.length}/1000</small>
                                <button className="btn btn-danger" type="submit"
                                        disabled={isSubmitting || !content.trim()}>
                                    {isSubmitting ? 'Đang gửi...' : 'Gửi bình luận'}
                                </button>
                            </div>
                        </form>
                        {commentError && <p className="alert alert-danger mt-3" role="alert">{commentError}</p>}
                        <button
                            className="btn btn-link px-0"
                            type="button"
                            onClick={() => logout()}
                        >
                            Đăng xuất
                        </button>
                    </div>
                </div>
            ) : (
                <div className="comments-section__form card border-0 bg-body-tertiary">
                    <div className="card-body p-3 p-md-4">
                        <h3 className="h5 fw-bold mb-3">Đăng nhập để bình luận</h3>
                        <AuthForm />
                    </div>
                </div>
            )}
        </section>
    )
}
