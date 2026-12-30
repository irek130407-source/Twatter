import { useNavigate } from 'react-router'
import './user-icon.scss'

function UserIcon() {
    const navigate = useNavigate()
    
    return (
        <div className='user-logout-icon' onClick={() => navigate('/register')}>
            <div className='question'>?</div>
        </div>
    )
}

export default UserIcon
