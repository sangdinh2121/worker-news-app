import cors from 'cors'
import express from 'express'
import bcrypt from 'bcryptjs'
import { authenticate, signToken } from './auth.js'

export function createApp(pool) {
    const app = express()
    const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean)

    app.use(cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true)
                return
            }
            callback(new Error('Origin is not allowed by CORS.'))
        },
    }))
    app.use(express.json())

    app.get('/api/health', async (_request, response) => {
        try {
            await pool.query('SELECT 1')
            response.json({ status: 'ok', database: 'connected' })
        } catch {
            response.status(503).json({ status: 'error', database: 'unavailable' })
        }
    })

    app.get('/api/categories', async (_request, response) => {
        const [categories] = await pool.query(
            'SELECT slug, name FROM categories ORDER BY name',
        )
        response.json(categories)
    })

    app.get('/api/articles', async (_request, response) => {
        const [articles] = await pool.query(
            `SELECT id, slug, title, summary, content, image, author,
                    category_slug AS category, published_at AS publishedAt, featured
             FROM articles
             ORDER BY published_at DESC, id DESC`,
        )
        response.json(articles)
    })

    app.get('/api/articles/:id', async (request, response) => {
        const id = Number(request.params.id)
        if (!Number.isSafeInteger(id) || id < 1) {
            return response.status(400).json({
                message: 'Article id must be a positive integer.',
            })
        }

        const [articles] = await pool.query(
            `SELECT id, slug, title, summary, content, image, author,
                    category_slug AS category, published_at AS publishedAt, featured
             FROM articles
             WHERE id = ?`,
            [id],
        )

        if (articles.length === 0) {
            return response.status(404).json({ message: 'Article not found.' })
        }

        response.json(articles[0])
    })

    app.get('/api/articles/:id/comments', async (request, response) => {
        const articleId = Number(request.params.id)
        if (!Number.isSafeInteger(articleId) || articleId < 1) {
            return response.status(400).json({
                message: 'Article id must be a positive integer.',
            })
        }

        const [articles] = await pool.query(
            'SELECT id FROM articles WHERE id = ?',
            [articleId],
        )
        if (articles.length === 0) {
            return response.status(404).json({ message: 'Article not found.' })
        }

        const [comments] = await pool.query(
            `SELECT comments.id, comments.article_id AS articleId, comments.content,
                    comments.created_at AS createdAt, users.full_name AS author
             FROM comments
             JOIN users ON users.id = comments.user_id
             WHERE comments.article_id = ?
             ORDER BY comments.created_at ASC, comments.id ASC`,
            [articleId],
        )
        response.json(comments)
    })

    app.post('/api/articles/:id/comments', authenticate, async (request, response) => {
        const articleId = Number(request.params.id)
        if (!Number.isSafeInteger(articleId) || articleId < 1) {
            return response.status(400).json({
                message: 'Article id must be a positive integer.',
            })
        }

        const content = typeof request.body?.content === 'string'
            ? request.body.content.trim()
            : ''
        if (!content || content.length > 1000) {
            return response.status(400).json({
                message: 'Comment must contain between 1 and 1000 characters.',
            })
        }

        const [articles] = await pool.query(
            'SELECT id FROM articles WHERE id = ?',
            [articleId],
        )
        if (articles.length === 0) {
            return response.status(404).json({ message: 'Article not found.' })
        }

        const [result] = await pool.query(
            'INSERT INTO comments (article_id, user_id, content) VALUES (?, ?, ?)',
            [articleId, request.user.id, content],
        )
        const [comments] = await pool.query(
            `SELECT comments.id, comments.article_id AS articleId, comments.content,
                    comments.created_at AS createdAt, users.full_name AS author
             FROM comments
             JOIN users ON users.id = comments.user_id
             WHERE comments.id = ?`,
            [result.insertId],
        )
        response.status(201).json(comments[0])
    })

    //dăng ký
    app.post('/api/auth/register', async (request, response) => {
        const { username, password, fullName } = request.body ?? {}
        const name = String(username ?? '').trim()
        const display = String(fullName ?? '').trim()

        if (!/^[a-zA-Z0-9_]{3,30}$/.test(name)) {
            return response.status(400).json({ message: 'Tên đăng nhập gồm 3-30 ký tự chữ, số hoặc dấu gạch dưới.' })
        }
        if (typeof password !== 'string' || password.length < 6) {
            return response.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự.' })
        }
        if (!display || display.length > 100) {
            return response.status(400).json({ message: 'Vui lòng nhập họ tên (tối đa 100 ký tự).' })
        }

        const passwordHash = await bcrypt.hash(password, 10)
        try {
            const [result] = await pool.query(
                'INSERT INTO users (username, password_hash, full_name) VALUES (?, ?, ?)',
                [name, passwordHash, display],
            )
            const user = { id: result.insertId, username: name, fullName: display }
            response.status(201).json({ token: signToken(user), user })
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                return response.status(409).json({ message: 'Tên đăng nhập đã tồn tại.' })
            }
            throw error
        }
    })

    //đăng nhập
    app.post('/api/auth/login', async (request, response) => {
        const { username, password } = request.body ?? {}
        if (typeof username !== 'string' || typeof password !== 'string') {
            return response.status(400).json({ message: 'Thiếu tên đăng nhập hoặc mật khẩu.' })
        }

        const [rows] = await pool.query(
            'SELECT id, username, password_hash, full_name FROM users WHERE username = ?',
            [username.trim()],
        )
        const row = rows[0]
        const valid = row && (await bcrypt.compare(password, row.password_hash))
        if (!valid) {
            return response.status(401).json({ message: 'Sai tên đăng nhập hoặc mật khẩu.' })
        }

        const user = { id: row.id, username: row.username, fullName: row.full_name }
        response.json({ token: signToken(user), user })
    })

    app.get('/api/auth/me', authenticate, async (request, response) => {
        const [rows] = await pool.query(
            'SELECT id, username, full_name AS fullName FROM users WHERE id = ?',
            [request.user.id],
        )
        if (rows.length === 0) {
            return response.status(401).json({ message: 'Tài khoản không còn tồn tại.' })
        }
        response.json(rows[0])
    })
    //bình luận
    app.get('/api/articles/:id/comments', async (request, response) => {
        const id = Number(request.params.id)
        if (!Number.isSafeInteger(id) || id < 1) {
            return response.status(400).json({ message: 'Article id must be a positive integer.' })
        }
        const [comments] = await pool.query(
            `SELECT c.id, c.content, c.created_at AS createdAt,
                    c.user_id AS userId, u.full_name AS authorName
             FROM comments c
             JOIN users u ON u.id = c.user_id
             WHERE c.article_id = ?
             ORDER BY c.created_at DESC, c.id DESC`,
            [id],
        )
        response.json(comments)
    })

    // Chỉ người dùng đã đăng nhập
    app.post('/api/articles/:id/comments', authenticate, async (request, response) => {
        const id = Number(request.params.id)
        const content = String(request.body?.content ?? '').trim()
        if (!Number.isSafeInteger(id) || id < 1) {
            return response.status(400).json({ message: 'Article id must be a positive integer.' })
        }
        if (content.length < 1 || content.length > 1000) {
            return response.status(400).json({ message: 'Bình luận phải từ 1 đến 1000 ký tự.' })
        }
        try {
            const [result] = await pool.query(
                'INSERT INTO comments (article_id, user_id, content) VALUES (?, ?, ?)',
                [id, request.user.id, content],
            )
            response.status(201).json({ id: result.insertId })
        } catch (error) {
            if (error.code === 'ER_NO_REFERENCED_ROW_2') {
                return response.status(404).json({ message: 'Article not found.' })
            }
            throw error
        }
    })

    // Chỉ chủ của bình luận mới xóa được
    app.delete('/api/comments/:id', authenticate, async (request, response) => {
        const id = Number(request.params.id)
        if (!Number.isSafeInteger(id) || id < 1) {
            return response.status(400).json({ message: 'Comment id must be a positive integer.' })
        }
        const [rows] = await pool.query('SELECT user_id FROM comments WHERE id = ?', [id])
        if (rows.length === 0) {
            return response.status(404).json({ message: 'Comment not found.' })
        }
        if (rows[0].user_id !== request.user.id) {
            return response.status(403).json({ message: 'Bạn chỉ được xóa bình luận của mình.' })
        }
        await pool.query('DELETE FROM comments WHERE id = ?', [id])
        response.status(204).end()
    })

    app.use((request, response) => {
        response.status(404).json({ message: `Route not found: ${request.method} ${request.path}` })
    })

    app.use((error, _request, response, _next) => {
        if (response.headersSent) {
            return
        }
        if (error.type === 'entity.parse.failed') {
            response.status(400).json({ message: 'Request body must contain valid JSON.' })
            return
        }
        if (error.message === 'Origin is not allowed by CORS.') {
            response.status(403).json({ message: 'Origin is not allowed.' })
            return
        }
        console.error('API request failed:', error)
        response.status(500).json({ message: 'Internal server error.' })
    })

    return app
}
