import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, User, LogOut, Search, Bell, MessageCircle, Shield } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
const Navbar = () => {
    const { user, logout, socket } = useAuth();
    const [notifCount, setNotifCount] = useState(0);
    const location = useLocation();

    useEffect(() => {
        if (user) {
            fetchNotifCount();
        }
    }, [user]);

    useEffect(() => {
        if (socket && user) {
            socket.on(`notification-${user._id}`, () => {
                setNotifCount(prev => prev + 1);
            });

            return () => socket.off(`notification-${user._id}`);
        }
    }, [socket, user]);

    useEffect(() => {
        if (user && location.pathname === '/notifications') {
            setNotifCount(0);
        }
    }, [location, user]);

    const fetchNotifCount = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifCount(data.filter(n => !n.isRead).length);
        } catch (error) {
            console.error('Failed to fetch count');
        }
    };

    if (!user) return null;

    return (
        <nav className="sticky top-0 z-50 glass border-b border-slate-800 px-4 py-3">
            <div className="container mx-auto flex justify-between items-center max-w-4xl">
                <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                    SocialPulse
                </Link>

                <div className="flex items-center space-x-6">
                    <Link to="/" className={`hover:text-blue-400 transition-colors ${location.pathname === '/' ? 'text-blue-500' : ''}`}>
                        <Home size={24} />
                    </Link>
                    {user.isAdmin && (
                        <Link to="/admin" className={`hover:text-purple-400 transition-colors ${location.pathname === '/admin' ? 'text-purple-500' : ''}`}>
                            <Shield size={24} />
                        </Link>
                    )}
                    <Link to="/search" className={`hover:text-blue-400 transition-colors ${location.pathname === '/search' ? 'text-blue-500' : ''}`}>
                        <Search size={24} />
                    </Link>
                    <Link to="/notifications" className={`relative hover:text-blue-400 transition-colors ${location.pathname === '/notifications' ? 'text-blue-500' : ''}`}>
                        <Bell size={24} />
                        {notifCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-[10px] rounded-full w-4 h-4 flex items-center justify-center font-bold animate-pulse">
                                {notifCount}
                            </span>
                        )}
                    </Link>
                    <Link to="/messages" className={`hover:text-blue-400 transition-colors ${location.pathname === '/messages' ? 'text-blue-500' : ''}`}>
                        <MessageCircle size={24} />
                    </Link>
                    <Link to={`/profile/${user.username}`} className="flex items-center space-x-2 border border-slate-700 rounded-full px-2 py-1 hover:bg-slate-800 transition-colors">
                        <div className="relative">
                            <img src={user.profilePic} alt={user.username} className="w-8 h-8 rounded-full object-cover" />
                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-900 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
                        </div>
                        <span className="hidden sm:inline font-medium text-sm">{user.displayName || user.username}</span>
                    </Link>
                    <button onClick={logout} className="text-slate-400 hover:text-red-400 transition-colors">
                        <LogOut size={22} />
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

