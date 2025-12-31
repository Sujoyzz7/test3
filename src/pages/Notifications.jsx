import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, UserPlus, Bell, CheckCircle2, Trash2, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadNotifications = async () => {
            await fetchNotifications();
            await markAsRead();
        };
        loadNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(data);
        } catch (error) {
            console.error('Failed to fetch notifications');
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.put('http://localhost:5000/api/notifications/read', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Failed to mark notifications as read');
        }
    };

    const deleteNotification = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/notifications/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications(prev => prev.filter(n => n._id !== id));
        } catch (error) {
            console.error('Failed to delete notification');
        }
    };

    const clearAll = async () => {
        if (!window.confirm('Are you sure you want to clear all notifications?')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete('http://localhost:5000/api/notifications/clear', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setNotifications([]);
        } catch (error) {
            console.error('Failed to clear notifications');
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'like': return <Heart className="text-rose-500 fill-rose-500" size={20} />;
            case 'comment': return <MessageCircle className="text-blue-500 fill-blue-500" size={20} />;
            case 'follow': return <UserPlus className="text-emerald-500" size={20} />;
            case 'message': return <Bell className="text-purple-500" size={20} />;
            default: return <Bell size={20} />;
        }
    };

    const getMessage = (notif) => {
        switch (notif.type) {
            case 'like': return 'liked your post';
            case 'comment': return `commented: "${notif.text}"`;
            case 'follow': return 'started following you';
            case 'message': return `sent you a message: "${notif.text}"`;
            default: return 'sent you a notification';
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold flex items-center space-x-3">
                        <span>Notifications</span>
                        <span className="bg-blue-500 text-xs px-2 py-1 rounded-full">{notifications.filter(n => !n.isRead).length} New</span>
                    </h1>
                </div>
                <div className="flex items-center space-x-4">
                    <button onClick={fetchNotifications} className="text-sm text-blue-400 hover:underline">Refresh</button>
                    {notifications.length > 0 && (
                        <button onClick={clearAll} className="text-sm text-red-400 hover:text-red-300 transition-colors flex items-center space-x-1">
                            <Trash2 size={16} />
                            <span>Clear All</span>
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                {loading ? (
                    <div className="flex justify-center py-20">
                        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                ) : notifications.length > 0 ? (
                    <div className="bg-slate-900/50 rounded-3xl border border-slate-800/50 overflow-hidden divide-y divide-slate-800/50 backdrop-blur-md">
                        <AnimatePresence>
                            {notifications.map((notif, index) => (
                                <motion.div
                                    key={notif._id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`p-5 flex items-start space-x-4 transition-colors group relative hover:bg-slate-800/30 ${!notif.isRead ? 'bg-blue-500/5' : ''}`}
                                >
                                    <Link to={`/profile/${notif.sender.username}`}>
                                        <img src={notif.sender.profilePic} alt={notif.sender.username} className="w-12 h-12 rounded-2xl object-cover border border-slate-700" />
                                    </Link>

                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-1">
                                            {getIcon(notif.type)}
                                            <Link to={`/profile/${notif.sender.username}`} className="font-bold hover:underline flex items-center space-x-1">
                                                <span>{notif.sender.username}</span>
                                                {(notif.sender.isVerified || notif.sender.isAdmin) && (
                                                    <CheckCircle size={14} className="text-blue-500 fill-blue-500 text-white" />
                                                )}
                                            </Link>
                                            <span className="text-slate-400 text-sm">{getMessage(notif)}</span>
                                        </div>

                                        <div className="text-xs text-slate-500 mb-2">
                                            {formatDistanceToNow(new Date(notif.createdAt))} ago
                                        </div>

                                        {notif.type === 'follow' && (
                                            <Link
                                                to={`/profile/${notif.sender.username}`}
                                                className="inline-flex items-center space-x-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg transition-all"
                                            >
                                                <span>View Profile</span>
                                            </Link>
                                        )}

                                        {notif.post ? (
                                            <Link to={`/profile/${notif.sender.username}`} className="mt-3 block bg-slate-800/50 rounded-xl p-3 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                                <div className="flex items-center space-x-3">
                                                    {notif.post.image ? (
                                                        <img src={notif.post.image} className="w-10 h-10 rounded-lg object-cover" />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center text-xs">Post</div>
                                                    )}
                                                    <p className="text-sm text-slate-400 line-clamp-1 italic">"{notif.post.content}"</p>
                                                </div>
                                            </Link>
                                        ) : (
                                            (notif.type === 'like' || notif.type === 'comment') && (
                                                <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-500 italic">
                                                    Post no longer available
                                                </div>
                                            )
                                        )}
                                    </div>

                                    <div className="flex flex-col items-center space-y-2">
                                        {!notif.isRead && (
                                            <div className="w-2 h-2 bg-blue-500 rounded-full ring-4 ring-blue-500/20"></div>
                                        )}
                                        <button
                                            onClick={() => deleteNotification(notif._id)}
                                            className="p-2 text-slate-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                            title="Delete notification"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-slate-800 border-dashed">
                        <CheckCircle2 size={48} className="mx-auto mb-4 text-slate-700" />
                        <h3 className="text-xl font-bold text-slate-400">All caught up!</h3>
                        <p className="text-slate-500">No new notifications at the moment.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
