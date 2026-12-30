import { useContext } from 'react'
import { ThemeContext } from '../../contexts/ThemeContext'
import './ThemeToggle.scss'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext)
  const isDark = theme === 'dark'
  const label = isDark ? 'Включить светлую тему' : 'Включить тёмную тему'

  return (
    <button
      className="theme-toggle-button"
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <img src={isDark ? '/sun.svg' : '/moon.svg'} alt="" width="22" height="22" />
    </button>
  )
}
