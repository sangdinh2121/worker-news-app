# Tài liệu thống nhất API — Worker News

Tài liệu này là hợp đồng dữ liệu chung giữa frontend và backend. Backend hiện dùng Express và MySQL local; khi chuyển database sang RDS, hợp đồng API không đổi.

## Thông tin chung

- Base URL local: `http://localhost:3001/api`
- Frontend cấu hình base URL qua `VITE_API_URL` trong file `.env` ở thư mục gốc.
- Dữ liệu và lỗi đều trả về JSON; tên trường API dùng `snake_case` khi có nhiều từ.
- Frontend ánh xạ `published_at` thành `publishedAt` trong kiểu `Article`.
- Ngày `published_at` trả về theo chuỗi ISO 8601 do MySQL driver tuần tự hóa, ví dụ `2026-11-02T00:00:00.000Z`.
- Bài viết và danh mục chỉ đọc; người dùng có thể đăng ký, đăng nhập và gửi bình luận.

## Endpoint

| Method | Đường dẫn | Thành công | Mục đích |
|---|---|---|---|
| `GET` | `/health` | `200` | Kiểm tra API và kết nối database |
| `GET` | `/categories` | `200` | Lấy danh sách danh mục |
| `GET` | `/articles` | `200` | Lấy danh sách bài viết có lọc và phân trang |
| `GET` | `/articles/:id` | `200` | Lấy một bài viết theo ID |
| `GET` | `/articles/:id/comments` | `200` | Lấy bình luận của bài viết |
| `POST` | `/articles/:id/comments` | `201` | Gửi bình luận (cần JWT Bearer) |
| `POST` | `/auth/register` | `201` | Tạo tài khoản |
| `POST` | `/auth/login` | `200` | Đăng nhập và nhận JWT |
| `GET` | `/auth/me` | `200` | Lấy tài khoản hiện tại (cần JWT Bearer) |

`/auth/login` và `/auth/register` dùng chung giới hạn 10 yêu cầu mỗi IP trong 15 phút;
vượt giới hạn sẽ trả về `429`.

### Bình luận

`GET /articles/:id/comments` trả về danh sách bình luận theo thời gian tạo tăng dần:

```json
[
  {
    "id": 1,
    "articleId": 2,
    "content": "Bài viết rất hữu ích.",
    "createdAt": "2026-11-28T00:00:00.000Z",
    "author": "Người đọc"
  }
]
```

`POST /articles/:id/comments` nhận `{ "content": "..." }` và cần header
`Authorization: Bearer <token>`. Nội dung sau khi loại bỏ khoảng trắng phải có
1–1000 ký tự. Bình luận được gắn với tài khoản từ JWT, không nhận `user_id` từ client.

## Cấu trúc dữ liệu

### Danh mục

`GET /categories` trả về một mảng:

```json
[
  {
    "slug": "the-thao",
    "name": "Thể thao"
  }
]
```

`slug` hiện nhận một trong các giá trị: `thoi-su`, `the-gioi`, `kinh-doanh`, `cong-nghe`, `the-thao`, `giai-tri`.

### Bài viết

`GET /articles` hỗ trợ các query `category`, `q`, `page` và `limit`. Mặc định
`page=1`, `limit=9`; `limit` tối đa là 100. Tìm kiếm `q` trên tiêu đề và tóm tắt.
Kết quả danh sách không bao gồm nội dung đầy đủ; endpoint chi tiết vẫn trả về `content`.

Ví dụ `GET /articles?category=the-thao&q=đội&page=1&limit=9`:

```json
{
  "articles": [
    {
      "id": 2,
      "slug": "doi-tuyen-thang-dam",
      "title": "Đội tuyển thắng đậm trận mở màn",
      "summary": "Chiến thắng 3-0 trên sân nhà giúp đội tuyển dẫn đầu bảng.",
      "image": "/images/bg2.jpg",
      "author": "Trần Thị B",
      "category": "the-thao",
      "publishedAt": "2026-10-31T00:00:00.000Z",
      "featured": 1,
      "viewCount": 2140
    }
  ],
  "page": 1,
  "limit": 9,
  "total": 1,
  "totalPages": 1
}
```

`GET /articles/:id` trả về một bài viết gồm cả trường `content`.

| Trường | Kiểu | Quy tắc |
|---|---|---|
| `id` | number | Số nguyên dương, duy nhất |
| `slug` | string | Slug duy nhất của bài |
| `title` | string | Tiêu đề |
| `summary` | string | Nội dung tóm tắt |
| `content` | string hoặc `null` | Nội dung đầy đủ, có thể chưa nhập |
| `image` | string hoặc `null` | URL hoặc đường dẫn ảnh |
| `author` | string hoặc `null` | Tên tác giả |
| `category` | string | Slug danh mục đã khai báo |
| `published_at` | string | Ngày giờ ISO 8601 |
| `featured` | number hoặc boolean | `1`/`true` nếu là tin nổi bật; nếu không là `0`/`false` |

## Lỗi

Lỗi có cấu trúc:

```json
{
  "message": "Article not found."
}
```

| HTTP status | Ý nghĩa |
|---|---|
| `400` | ID không phải số nguyên dương hoặc JSON request sai định dạng |
| `403` | Origin không nằm trong `FRONTEND_URL` |
| `404` | Không tìm thấy bài viết hoặc đường dẫn API |
| `401` | Thiếu/sai JWT hoặc tài khoản không tồn tại |
| `409` | Tên đăng nhập đã tồn tại |
| `429` | Vượt giới hạn yêu cầu đăng nhập/đăng ký |
| `500` | Lỗi xử lý request hoặc truy vấn database |
| `503` | API hoạt động nhưng không kết nối được database (`/health`) |

Ví dụ `GET /articles/abc`:

```json
{
  "message": "Article id must be a positive integer."
}
```

Ví dụ `GET /articles/99999` khi ID không tồn tại:

```json
{
  "message": "Article not found."
}
```

## CORS và cấu hình

- Backend đọc `FRONTEND_URL` từ `server/.env`. Có thể khai báo nhiều origin, phân cách bằng dấu phẩy.
- Frontend đọc `VITE_API_URL` từ `.env` tại thư mục gốc, mặc định là `http://localhost:3001/api`.
- Thông tin MySQL/RDS chỉ được lưu ở cấu hình backend (`server/.env`), không đặt trong biến `VITE_*`.
- Không commit các file `.env` có mật khẩu.

## Thử API local

```powershell
Invoke-RestMethod http://localhost:3001/api/health
Invoke-RestMethod http://localhost:3001/api/categories
Invoke-RestMethod http://localhost:3001/api/articles
Invoke-RestMethod http://localhost:3001/api/articles/1
```
