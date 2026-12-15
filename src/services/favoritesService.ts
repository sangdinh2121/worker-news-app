import axios from 'axios'
import { AuthSessionExpiredError } from './commentsService'

const client = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
})

const authHeader = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } })

function fail(error: unknown): never {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        if (error.response?.status === 401) throw new AuthSessionExpiredError()
        throw new Error(error.response?.data?.message ?? 'Không thể kết nối API.')
    }
    throw error instanceof Error ? error : new Error('Đã xảy ra lỗi.')
}

export async function getFavoriteIds(token: string): Promise<number[]> {
    try {
        const response = await client.get<number[]>('/favorites', authHeader(token))
        return response.data
    } catch (error) {
        fail(error)
    }
}

export async function addFavorite(id: number, token: string): Promise<void> {
    try {
        await client.put(`/favorites/${id}`, null, authHeader(token))
    } catch (error) {
        fail(error)
    }
}

export async function removeFavorite(id: number, token: string): Promise<void> {
    try {
        await client.delete(`/favorites/${id}`, authHeader(token))
    } catch (error) {
        fail(error)
    }
}