import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Users, FileText, AlertTriangle, Shield, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('users'); // users, reports
    const [stats, setStats] = useState({ userCount: 0, postCount: 0, reportCount: 0 });
    const [users, setUsers] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
        fetchUsers();
        fetchReports();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/admin/stats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/admin/users', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', loading);
            setLoading(false);
        }
    };

    const fetchReports = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/admin/reports', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReports(data);
        } catch (error) {
            console.error('Error fetching reports:', error);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(users.filter(u => u._id !== userId));
            fetchStats();
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Failed to delete user');
        }
    };

    const handleUserAction = async (userId, updates) => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.put(`http://localhost:5000/api/admin/users/${userId}`, updates, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(users.map(u => u._id === userId ? { ...u, ...data } : u));
        } catch (error) {
            console.error('Error updating user:', error);
            alert('Failed to update user');
        }
    };

    const handleReportAction = async (reportId, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/admin/reports/${reportId}`, { status }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setReports(reports.map(r => r._id === reportId ? { ...r, status } : r));
            fetchStats();
        } catch (error) {
            console.error('Error updating report:', error);
        }
    };

    const handleDeletePost = async (reportId, postId) => {
        if (!window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) return;
        try {
            const token = localStorage.getItem('token');
            // Delete the post
            await axios.delete(`http://localhost:5000/api/admin/posts/${postId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Update local state: reports referring to this post should show "Deleted Content"
            // Also, we can update the status of the specific report to 'action_taken' if the backend does it, 
            // but for UI responsiveness let's update local state.
            setReports(reports.map(r => r.post && r.post._id === postId ? { ...r, status: 'action_taken', post: null } : r));
            fetchStats();
        } catch (error) {
            console.error('Error deleting post:', error);
            alert('Failed to delete post');
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen"><div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    if (!user?.isAdmin) {
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] text-center">
                <Shield size={64} className="text-red-500 mb-4" />
                <h1 className="text-3xl font-bold mb-2">Access Denied</h1>
                <p className="text-slate-400">You do not have permission to view this page.</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Admin Dashboard</h1>
                    <p className="text-slate-400">Manage users and content</p>
                </div>
                <div className="flex space-x-4">
                    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                        <p className="text-slate-400 text-xs uppercase font-bold">Total Users</p>
                        <p className="text-2xl font-bold">{stats.userCount}</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                        <p className="text-slate-400 text-xs uppercase font-bold">Total Posts</p>
                        <p className="text-2xl font-bold">{stats.postCount}</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                        <p className="text-slate-400 text-xs uppercase font-bold">Pending Reports</p>
                        <p className="text-2xl font-bold text-yellow-500">{stats.reportCount}</p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-6 mb-6 border-b border-slate-700">
                <button
                    onClick={() => setActiveTab('users')}
                    className={`pb-3 px-2 font-medium transition-colors relative ${activeTab === 'users' ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}
                >
                    <div className="flex items-center space-x-2">
                        <Users size={18} />
                        <span>Users</span>
                    </div>
                    {activeTab === 'users' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
                </button>
                <button
                    onClick={() => setActiveTab('reports')}
                    className={`pb-3 px-2 font-medium transition-colors relative ${activeTab === 'reports' ? 'text-blue-500' : 'text-slate-400 hover:text-white'}`}
                >
                    <div className="flex items-center space-x-2">
                        <AlertTriangle size={18} />
                        <span>Reports</span>
                        {stats.reportCount > 0 && (
                            <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{stats.reportCount}</span>
                        )}
                    </div>
                    {activeTab === 'reports' && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
                </button>
            </div>

            {/* Content */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-[500px]">
                {activeTab === 'users' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-800 text-slate-400 text-xs uppercase font-bold">
                                <tr>
                                    <th className="px-6 py-4">User</th>
                                    <th className="px-6 py-4">Email</th>
                                    <th className="px-6 py-4">Role</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {users.map(u => (
                                    <tr key={u._id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <img src={u.profilePic} alt="" className="w-8 h-8 rounded-full object-cover" />
                                                <div>
                                                    <div className="flex items-center space-x-1">
                                                        <span className="font-medium text-white">{u.username}</span>
                                                        {u.isVerified && <CheckCircle size={14} className="text-blue-500" fill="currentColor" className="text-blue-500" />}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-300">{u.email}</td>
                                        <td className="px-6 py-4">
                                            {u.isAdmin ? (
                                                <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded text-xs font-bold">Admin</span>
                                            ) : (
                                                <span className="bg-slate-700/50 text-slate-400 px-2 py-1 rounded text-xs font-bold">User</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {u.isBanned ? (
                                                <span className="bg-red-500/20 text-red-500 px-2 py-1 rounded text-xs font-bold">Banned</span>
                                            ) : (
                                                <span className="bg-emerald-500/20 text-emerald-500 px-2 py-1 rounded text-xs font-bold">Active</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {!u.isAdmin && (
                                                <div className="flex justify-end space-x-2">
                                                    <button
                                                        onClick={() => handleUserAction(u._id, { isVerified: !u.isVerified })}
                                                        className={`p-2 rounded-lg transition-colors ${u.isVerified ? 'text-blue-500 bg-blue-500/10 hover:bg-blue-500/20' : 'text-slate-500 hover:text-blue-500 hover:bg-slate-700'}`}
                                                        title={u.isVerified ? "Remove Verification" : "Verify User"}
                                                    >
                                                        <CheckCircle size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleUserAction(u._id, { isBanned: !u.isBanned })}
                                                        className={`p-2 rounded-lg transition-colors ${u.isBanned ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20' : 'text-slate-500 hover:text-red-500 hover:bg-slate-700'}`}
                                                        title={u.isBanned ? "Unban User" : "Ban User"}
                                                    >
                                                        <Shield size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteUser(u._id)}
                                                        className="p-2 hover:bg-red-500/10 text-slate-500 hover:text-red-500 rounded-lg transition-colors"
                                                        title="Delete User"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'reports' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-800 text-slate-400 text-xs uppercase font-bold">
                                <tr>
                                    <th className="px-6 py-4">Reported By</th>
                                    <th className="px-6 py-4">Reason</th>
                                    <th className="px-6 py-4">Post Author</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {reports.map(report => (
                                    <tr key={report._id} className="hover:bg-slate-800/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <img src={report.reporter.profilePic} alt="" className="w-8 h-8 rounded-full object-cover" />
                                                <span className="font-medium text-white">{report.reporter.username}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-white block">{report.reason}</span>
                                            <span className="text-xs text-slate-500">{formatDistanceToNow(new Date(report.createdAt))} ago</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-300">
                                            {report.post ? report.post.user.username : <span className="text-red-500 italic">Deleted Content</span>}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${report.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                                                report.status === 'reviewed' ? 'bg-blue-500/20 text-blue-500' :
                                                    report.status === 'dismissed' ? 'bg-slate-700 text-slate-400' :
                                                        'bg-emerald-500/20 text-emerald-500'
                                                }`}>
                                                {report.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button
                                                    onClick={() => handleReportAction(report._id, 'dismissed')}
                                                    className="p-2 hover:bg-slate-700 text-slate-500 hover:text-white rounded-lg transition-colors"
                                                    title="Dismiss"
                                                >
                                                    <XCircle size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleReportAction(report._id, 'reviewed')}
                                                    className="p-2 hover:bg-blue-500/10 text-blue-500 hover:text-blue-400 rounded-lg transition-colors"
                                                    title="Mark Reviewed"
                                                >
                                                    <CheckCircle size={18} />
                                                </button>
                                                {report.post && (
                                                    <button
                                                        onClick={() => handleDeletePost(report._id, report.post._id)}
                                                        className="p-2 hover:bg-red-500/10 text-red-500 hover:text-red-400 rounded-lg transition-colors"
                                                        title="Delete Post"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {reports.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-8 text-center text-slate-500">No reports found</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
