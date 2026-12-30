import './UserAvatar.scss'

export default function UserAvatar({ name, large = false }) {
  const initial = name?.trim().charAt(0).toUpperCase() || '?'

  return (
    <span className={large ? 'user-avatar user-avatar--large' : 'user-avatar'}>
      {initial}
    </span>
  )
}
