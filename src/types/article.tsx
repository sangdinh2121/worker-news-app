import type { CategorySlug } from './category'

export interface Article {
    id: number
    title: string
    slug: string
    category: CategorySlug
    summary: string
    image: string
    author: string
    publishedAt: string
    featured?: boolean
    content?: string
    viewCount?: number
}

export interface ArticleQuery {
    page?: number
    limit?: number
    category?: string
    q?: string
}

export interface ArticlePage {
    articles: Article[]
    page: number
    limit: number
    total: number
    totalPages: number
}