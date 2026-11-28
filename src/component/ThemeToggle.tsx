import { useTheme } from '../hooks/useTheme'

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()
    const isDark = theme === 'dark'
    const label = isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'

    return (
        <button
            type="button"
            className="btn btn-outline-secondary btn-sm text-nowrap"
            onClick={toggleTheme}
            aria-label={label}
            title={label}
        >
            {isDark ? 'Sáng' : 'Tối'}
        </button>
    )
}