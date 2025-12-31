import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search as SearchIcon, UserPlus, UserCheck, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Search = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const { user: currentUser, updateUser, onlineUsers } = useAuth();
    const [followingList, setFollowingList] = useState([]);
    const [suggestedUsers, setSuggestedUsers] = useState([]);

    useEffect(() => {
        if (currentUser?.following) {
            setFollowingList(currentUser.following);
        }
        fetchSuggested();
    }, [currentUser]);

    const fetchSuggested = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/users/suggested', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSuggestedUsers(data);
        } catch (error) {
            console.error('Failed to fetch suggested users');
        }
    };

    const trendingTags = ['#javascript', '#webdev', '#socialpulse', '#coding', '#reactjs', '#glassmorphism'];

    const performSearch = async (searchTerm) => {
        if (!searchTerm.trim() || !currentUser) return;

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`http://localhost:5000/api/users/search?query=${searchTerm}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResults(data);
        } catch (error) {
            console.error('Search failed');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        performSearch(query);
    };

    const handleFollow = async (userId) => {
        if (!currentUser) return;
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post(`http://localhost:5000/api/users/follow/${userId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // If the backend returns { following: [...] }, we can use that.
            // Based on userController common patterns, it usually returns a message, but let's check.
            // Wait, I should probably update the currentUser state properly.

            let updatedFollowing;
            if (data.following) {
                updatedFollowing = data.following;
            } else {
                const isFollowing = (followingList || []).some(id => id && id.toString() === userId.toString());
                if (isFollowing) {
                    updatedFollowing = followingList.filter(id => id && id.toString() !== userId.toString());
                } else {
                    updatedFollowing = [...followingList, userId];
                }
            }

            setFollowingList(updatedFollowing);
            updateUser({ ...currentUser, following: updatedFollowing });

        } catch (error) {
            console.error('Follow failed:', error.response?.data || error);
            alert(error.response?.data?.message || 'Failed to follow user');
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-8">Search Users</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <form onSubmit={handleSearch} className="mb-10">
                        <div className="relative group">
                            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
                            <input
                                type="text"
                                placeholder="Search for usernames..."
                                className="w-full bg-slate-800/30 border border-slate-700/50 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-lg backdrop-blur-sm"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                    </form>

                    <div className="space-y-4">
                        {loading ? (
                            <div className="flex justify-center py-10">
                                <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        ) : results.length > 0 ? (
                            results.map((user, index) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    key={user._id}
                                    className="glass p-4 rounded-2xl border border-slate-800/50 flex items-center justify-between hover:bg-slate-800/30 transition-all group"
                                >
                                    <Link to={`/profile/${user.username}`} className="flex items-center space-x-4 flex-1">
                                        <div className="relative">
                                            <img src={user.profilePic} alt={user.username} className="w-14 h-14 rounded-2xl object-cover border border-slate-700 group-hover:border-blue-500/50 transition-colors" />
                                            <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-slate-900 rounded-full transition-colors ${onlineUsers.some(u => u.userId === user._id) ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-600'}`}></div>
                                        </div>
                                        <div>
                                            <div className="flex items-center space-x-1">
                                                <h4 className="font-bold text-lg group-hover:text-blue-400 transition-colors">{user.displayName || user.username}</h4>
                                                {(user.isVerified || user.isAdmin) && (
                                                    <CheckCircle size={16} className="text-blue-500 fill-blue-500 text-white" />
                                                )}
                                            </div>
                                            <p className="text-sm text-slate-500 line-clamp-1">@{user.username}</p>
                                        </div>
                                    </Link>

                                    {currentUser._id !== user._id && (
                                        <button
                                            onClick={() => handleFollow(user._id)}
                                            className={`p-3 rounded-xl transition-all active:scale-95 flex items-center space-x-2 font-medium text-sm ${followingList.some(id => id.toString() === user._id.toString())
                                                ? 'bg-slate-800 text-slate-300 hover:bg-red-500/10 hover:text-red-500'
                                                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20'
                                                }`}
                                        >
                                            {followingList.some(id => id.toString() === user._id.toString()) ? <UserCheck size={18} /> : <UserPlus size={18} />}
                                            <span className="hidden sm:inline">
                                                {followingList.some(id => id.toString() === user._id.toString()) ? 'Following' : 'Follow'}
                                            </span>
                                        </button>
                                    )}
                                </motion.div>
                            ))
                        ) : query && !loading ? (
                            <div className="text-center py-10 text-slate-500">
                                No users found matching "{query}"
                            </div>
                        ) : (
                            <div className="text-center py-16 text-slate-500 border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
                                <SearchIcon size={48} className="mx-auto mb-4 opacity-10" />
                                <p className="text-lg">Start typing to discover people</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar - Trending */}
                <div className="hidden lg:block space-y-6">
                    <div className="glass p-6 rounded-3xl border border-slate-800/50">
                        <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                            <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                            <span>Trending Topics</span>
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {trendingTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => {
                                        const q = tag.replace('#', '');
                                        setQuery(q);
                                        performSearch(q);
                                    }}
                                    className="px-3 py-1.5 bg-slate-800/50 hover:bg-blue-500/20 hover:text-blue-400 rounded-full text-sm text-slate-400 transition-all border border-slate-700/50"
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="glass p-6 rounded-3xl border border-slate-800/50">
                        <h3 className="text-lg font-bold mb-4 flex items-center justify-between">
                            <span>Suggested People</span>
                            <button onClick={fetchSuggested} className="text-[10px] uppercase tracking-widest text-blue-500 hover:text-blue-400 font-bold">Refresh</button>
                        </h3>
                        <div className="space-y-4">
                            {suggestedUsers.map(user => (
                                <div key={user._id} className="flex items-center justify-between group">
                                    <Link to={`/profile/${user.username}`} className="flex items-center space-x-3 flex-1 min-w-0">
                                        <div className="relative shrink-0">
                                            <img src={user.profilePic} alt={user.username} className="w-10 h-10 rounded-xl object-cover border border-slate-800" />
                                            <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-slate-900 rounded-full ${onlineUsers.some(u => u.userId === user._id) ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center space-x-1">
                                                <p className="text-sm font-bold truncate group-hover:text-blue-400 transition-colors">{user.displayName || user.username}</p>
                                                {(user.isVerified || user.isAdmin) && (
                                                    <CheckCircle size={12} className="text-blue-500 fill-blue-500 text-white" />
                                                )}
                                            </div>
                                            <p className="text-[10px] text-slate-500 truncate">@{user.username}</p>
                                        </div>
                                    </Link>
                                    <button
                                        onClick={() => handleFollow(user._id)}
                                        className={`p-2 rounded-lg transition-all ${followingList.some(id => id.toString() === user._id.toString())
                                            ? 'text-slate-500 hover:text-red-500'
                                            : 'text-blue-500 hover:bg-blue-500/10'}`}
                                    >
                                        {followingList.some(id => id.toString() === user._id.toString()) ? <UserCheck size={18} /> : <UserPlus size={18} />}
                                    </button>
                                </div>
                            ))}
                            {suggestedUsers.length === 0 && (
                                <p className="text-xs text-slate-500 text-center py-4 italic">No suggestions right now</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Search;
