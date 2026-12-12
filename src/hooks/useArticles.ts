import { useEffect, useState } from 'react'
import { getArticles } from '../services/articleService'
import type { Article, ArticleQuery } from '../types/article'

interface UseArticlesResult {
    articles: Article[]
    pagination: {
        page: number
        limit: number
        total: number
        totalPages: number
    }
    isLoading: boolean
    error: string | null
}

export function useArticles(options: ArticleQuery = {}): UseArticlesResult {
    const { category, q, page = 1, limit = 100 } = options
    const requestKey = JSON.stringify([category, q, page, limit])
    const [result, setResult] = useState<{
        requestKey: string
        articles: Article[]
        pagination: UseArticlesResult['pagination']
        error: string | null
    }>({
        requestKey: '',
        articles: [],
        pagination: { page, limit, total: 0, totalPages: 0 },
        error: null,
    })

    useEffect(() => {
        let isActive = true

        getArticles({ category, q, page, limit })
            .then((loadedPage) => {
                if (isActive) {
                    setResult({
                        requestKey,
                        articles: loadedPage.articles,
                        pagination: {
                            page: loadedPage.page,
                            limit: loadedPage.limit,
                            total: loadedPage.total,
                            totalPages: loadedPage.totalPages,
                        },
                        error: null,
                    })
                }
            })
            .catch((loadError: unknown) => {
                if (isActive) {
                    setResult({
                        requestKey,
                        articles: [],
                        pagination: { page, limit, total: 0, totalPages: 0 },
                        error: loadError instanceof Error
                            ? loadError.message
                            : 'Không thể tải danh sách bài viết.',
                    })
                }
            })

        return () => {
            isActive = false
        }
    }, [category, q, page, limit, requestKey])

    const isCurrent = result.requestKey === requestKey
    return {
        articles: isCurrent ? result.articles : [],
        pagination: isCurrent
            ? result.pagination
            : { page, limit, total: 0, totalPages: 0 },
        isLoading: !isCurrent,
        error: isCurrent ? result.error : null,
    }
}
