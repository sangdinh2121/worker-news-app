
import { Link } from 'react-router-dom'
import { categories } from '../data/categories'

export default function Footer() {
    return (
        <footer className="bg-dark text-light mt-5 py-4">
            <div className="container">
                <div className="row">

                    <div className="col-md-4 mb-3">
                        <h5 className="text-danger fw-bold">
                            BÁO LAO ĐỘNG
                        </h5>
                        <p className="small text-secondary">
                            Cập nhật tin tức nhanh chóng, chính xác
                            và đa chiều về mọi lĩnh vực đời sống.
                        </p>
                    </div>

                    <div className="col-md-5 mb-3">
                        <h6 className="fw-bold mb-3">Chuyên mục</h6>
                        <div className="row">
                            {categories.map((category) => (
                                <div
                                    className="col-6 mb-2"
                                    key={category.slug}
                                >
                                    <Link
                                        to={`/category/${category.slug}`}
                                        className="text-light text-decoration-none small"
                                    >
                                        {category.name}
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="col-md-3 mb-3">
                        <h6 className="fw-bold mb-3">Liên hệ</h6>
                        <p className="small mb-2">
                            Email: laodong@gmail.com
                        </p>
                        <p className="small mb-2">
                            Báo điện tử Lao Động
                        </p>
                    </div>

                </div>

                <hr className="border-secondary" />

                <p className="text-center small text-secondary mb-0">
                    © {new Date().getFullYear()} Báo Lao Động.
                    All rights reserved.
                </p>
            </div>
        </footer>
    )
}
