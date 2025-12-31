import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfileRedirect = () => {
    const { user, loading } = useAuth();

    if (loading) return null;

    if (user) {
        return <Navigate to={`/profile/${user.username}`} replace />;
    }

    return <Navigate to="/login" replace />;
};

export default ProfileRedirect;
