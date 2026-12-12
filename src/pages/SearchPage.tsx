import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useArticles } from '../hooks/useArticles'
import ArticleList from '../component/ArticleList'

const PAGE_SIZE = 9

export default function SearchPage() {
    const [searchParams] = useSearchParams()
    const q = (searchParams.get('q') ?? '').trim()
    const [pagination, setPagination] = useState({ query: q, page: 1 })
    const currentPage = pagination.query === q ? pagination.page : 1
    const {
        articles,
        pagination: pageInfo,
        isLoading,
        error,
    } = useArticles({ q, page: currentPage, limit: PAGE_SIZE })

    if (isLoading) {
        return <p className="text-center text-muted" role="status">Đang tìm kiếm...</p>
    }

    if (error) {
        return <p className="alert alert-danger" role="alert">{error}</p>
    }

    if (!q) {
        return <p className="text-muted">Hãy nhập từ khóa để tìm kiếm.</p>
    }

    return (
        <>
            <h3 className="border-start border-danger border-4 ps-3 mb-2">
                Kết quả cho "{q}"
            </h3>
            <p className="text-muted mb-4">Tìm thấy {pageInfo.total} bài viết.</p>

            <ArticleList articles={articles} />

            {pageInfo.totalPages > 1 && (
                <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
                    <button
                        className="btn btn-outline-danger"
                        type="button"
                        onClick={() => setPagination({ query: q, page: currentPage - 1 })}
                        disabled={currentPage === 1}
                    >
                        Trước
                    </button>
                    <span>Trang {currentPage} / {pageInfo.totalPages}</span>
                    <button
                        className="btn btn-outline-danger"
                        type="button"
                        onClick={() => setPagination({ query: q, page: currentPage + 1 })}
                        disabled={currentPage === pageInfo.totalPages}
                    >
                        Sau
                    </button>
                </div>
            )}
        </>
    )
}