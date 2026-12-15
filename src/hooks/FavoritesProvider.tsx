import {useCallback, useEffect, useMemo, useState} from 'react'
import type { ReactNode } from 'react'
import { FavoritesContext } from './favoritesContext'
import {useAuth} from "./authContext.ts";
import {AuthSessionExpiredError} from "../services/commentsService.ts";
import {addFavorite, getFavoriteIds, removeFavorite} from "../services/favoritesService.ts";

export function FavoritesProvider({ children }: { children: ReactNode }) {
    const { token, logout } = useAuth()
    const [ids, setIds] = useState<number[]>([])
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!token) return
        let isActive = true
        getFavoriteIds(token)
            .then((loaded) => {
                if (isActive) { setIds(loaded); setError(null) }
            })
            .catch((loadError: unknown) => {
                if (!isActive) return
                if (loadError instanceof AuthSessionExpiredError) logout(loadError.message)
                else setError(loadError instanceof Error ? loadError.message : 'Không thể tải tin đã lưu.')
            })
        return () => { isActive = false }
    }, [token, logout])

    const favoriteIds = token ? ids : []

    const toggleFavorite = useCallback(async (articleId: number) => {
        if (!token) return
        const isSaved = ids.includes(articleId)
        try {
            if (isSaved) await removeFavorite(articleId, token)
            else await addFavorite(articleId, token)
            setIds((current) => isSaved
                ? current.filter((id) => id !== articleId)
                : [...current, articleId])
            setError(null)
        } catch (saveError) {
            if (saveError instanceof AuthSessionExpiredError) logout(saveError.message)
            else setError(saveError instanceof Error ? saveError.message : 'Không thể lưu tin.')
        }
    }, [token, ids, logout])

    const isFavorite = useCallback(
        (articleId: number) => favoriteIds.includes(articleId),
        [favoriteIds],
    )

    const value = useMemo(
        () => ({ favoriteIds, error, toggleFavorite, isFavorite }),
        [favoriteIds, error, toggleFavorite, isFavorite],
    )

    return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
