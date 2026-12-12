import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useArticles } from '../hooks/useArticles'
import { useCategories } from '../hooks/useCategories'
import ArticleList from '../component/ArticleList'

const PAGE_SIZE = 9

export default function CategoryPage() {
    const { slug } = useParams()
    const [pagination, setPagination] = useState({ slug, page: 1 })
    const currentPage = pagination.slug === slug ? pagination.page : 1
    const {
        articles,
        pagination: pageInfo,
        isLoading,
        error,
    } = useArticles({ category: slug, page: currentPage, limit: PAGE_SIZE })
    const { categories, isLoading: categoriesLoading, error: categoriesError } = useCategories()
    const category = categories.find((item) => item.slug === slug)

    if (categoriesLoading) {
        return <p className="text-center text-muted" role="status">Đang tải danh mục...</p>
    }
    if (categoriesError) {
        return <p className="alert alert-danger" role="alert">{categoriesError}</p>
    }
    if (!category) {
        return (
            <div className="text-center py-5">
                <h3>Không tìm thấy danh mục</h3>
                <Link to="/" className="btn btn-danger mt-3">Về trang chủ</Link>
            </div>
        )
    }
    if (isLoading) {
        return <p className="text-center text-muted" role="status">Đang tải tin tức...</p>
    }

    if (error) {
        return <p className="alert alert-danger" role="alert">{error}</p>
    }
    return (
        <>
            <h3 className="border-start border-danger border-4 ps-3 mb-4">
                {category.name}
            </h3>
            <ArticleList articles={articles} />
            {pageInfo.totalPages > 1 && (
                <div className="d-flex justify-content-center align-items-center gap-3 mt-4">
                    <button
                        className="btn btn-outline-danger"
                        type="button"
                        onClick={() => setPagination({ slug, page: currentPage - 1 })}
                        disabled={currentPage === 1}
                    >
                        Trước
                    </button>
                    <span>Trang {currentPage} / {pageInfo.totalPages}</span>
                    <button
                        className="btn btn-outline-danger"
                        type="button"
                        onClick={() => setPagination({ slug, page: currentPage + 1 })}
                        disabled={currentPage === pageInfo.totalPages}
                    >
                        Sau
                    </button>
                </div>
            )}
        </>
    )
}