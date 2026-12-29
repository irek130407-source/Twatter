import { Link } from 'react-router'
import './NotFoundPage.scss'

function NotFoundPage() {
  return (
    <section className="not-found">
      <div className="not-found__card">
        <div className="not-found__code" aria-hidden="true">
          4<img src="/twatter-logo.svg" alt="" />4
        </div>
        <h2>Страница не найдена</h2>
        <p>Возможно, ссылка устарела или в адресе есть опечатка.</p>
        <Link to="/" className="not-found__link">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
          Вернуться в ленту
        </Link>
      </div>
    </section>
  )
}

export default NotFoundPage
