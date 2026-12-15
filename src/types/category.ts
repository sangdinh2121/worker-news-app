export type CategorySlug =
    | 'thoi-su'
    | 'the-gioi'
    | 'kinh-doanh'
    | 'cong-nghe'
    | 'the-thao'
    | 'giai-tri'
    | 'xa-hoi'
    | 'cong-doan'
    | 'viec-lam'
    | 'phap-luat'

export interface Category {
    name: string
    slug: CategorySlug
}
