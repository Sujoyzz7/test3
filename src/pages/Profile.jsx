import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Post from '../components/Post';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Link as LinkIcon, Edit3, Share, MoreVertical, Copy, Twitter, Mail, MessageCircle, Eye, EyeOff, UserX, ArrowLeft, CheckCircle, Check, Briefcase, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import EditProfileModal from '../components/EditProfileModal';

const Profile = () => {
    const { username } = useParams();
    const navigate = useNavigate();
    const { user: currentUser, updateUser, onlineUsers } = useAuth();
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isFollowing, setIsFollowing] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showShareMenu, setShowShareMenu] = useState(false);
    const [isViewAs, setIsViewAs] = useState(false);
    const [showCopyFeedback, setShowCopyFeedback] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, [username, currentUser]);

    const fetchProfile = async () => {
        if (!username || username === 'undefined') {
            setLoading(false);
            return;
        }

        const decodedUsername = decodeURIComponent(username).trim();

        try {
            setLoading(true);
            setError(null);
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`http://localhost:5000/api/users/profile/${decodedUsername}`, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (data && data.user) {
                setProfile(data.user);
                setPosts(data.posts || []);
                setIsFollowing(
                    currentUser && data.user.followers
                        ? data.user.followers.some(id => id.toString() === currentUser._id.toString())
                        : false
                );
            } else {
                setProfile(null);
                setError('User not found');
            }
        } catch (err) {
            console.error('Failed to fetch profile:', err);
            setProfile(null);
            const message = err.response?.data?.message || err.message || 'Check your internet connection';
            setError(message === 'User not found' ? 'User not found' : `Oops! ${message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleFollow = async () => {
        if (!currentUser) {
            navigate('/login');
            return;
        }
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/users/follow/${profile._id}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const isNowFollowing = !isFollowing;
            setIsFollowing(isNowFollowing);

            setProfile(prev => ({
                ...prev,
                followers: isNowFollowing
                    ? [...(prev.followers || []), currentUser._id]
                    : (prev.followers || []).filter(id => id.toString() !== currentUser._id.toString())
            }));

            const currentFollowing = currentUser.following || [];
            const updatedFollowing = isNowFollowing
                ? [...currentFollowing, profile._id]
                : currentFollowing.filter(id => id.toString() !== profile._id.toString());

            updateUser({ ...currentUser, following: updatedFollowing });
        } catch (error) {
            console.error('Follow error:', error.response?.data || error.message);
        }
    };

    const handleShare = (platform) => {
        const url = window.location.href;
        if (platform === 'copy') {
            navigator.clipboard.writeText(url);
            setShowCopyFeedback(true);
            setTimeout(() => setShowCopyFeedback(false), 2000);
        } else if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=Check out ${profile.username}'s profile on SocialPulse!&url=${encodeURIComponent(url)}`);
        }
        setShowShareMenu(false);
    };

    if (loading) return (
        <div className="flex justify-center py-20">
            <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
    );

    if (error || !profile) return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
            <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center mb-6 border border-slate-800 shadow-xl">
                <UserX size={48} className="text-slate-700" />
            </div>
            <h2 className="text-3xl font-bold mb-2">{error === 'User not found' ? 'User Not Found' : 'Oops!'}</h2>
            <p className="text-slate-500 max-w-sm mb-8">
                {error === 'User not found'
                    ? `The username "${username}" doesn't seem to exist in our system.`
                    : error}
            </p>
            <div className="flex space-x-3">
                <button
                    onClick={fetchProfile}
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-2xl transition-all font-bold shadow-lg shadow-blue-500/20"
                >
                    Retry
                </button>
                <Link
                    to="/"
                    className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-2xl transition-all font-bold border border-slate-700"
                >
                    <ArrowLeft size={20} />
                    <span>Back Home</span>
                </Link>
            </div>
        </div>
    );

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl mx-auto"
        >
            {isViewAs && (
                <div className="bg-blue-600/20 border border-blue-500/50 rounded-2xl p-4 mb-6 flex items-center justify-between backdrop-blur-md">
                    <div className="flex items-center space-x-3 text-blue-100">
                        <Eye size={20} />
                        <div>
                            <p className="font-bold">Viewing as public</p>
                            <p className="text-xs text-blue-200/70">This is how other people see your profile.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsViewAs(false)}
                        className="bg-white text-blue-600 px-4 py-1.5 rounded-full text-xs font-bold hover:bg-blue-50 transition-colors shadow-lg"
                    >
                        Exit View As
                    </button>
                </div>
            )}

            {/* Header / Cover */}
            <div className="relative mb-20">
                <div className="h-48 w-full bg-slate-800 rounded-2xl overflow-hidden border border-slate-700">
                    <img src={profile.coverPhoto || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'} alt="Cover" className="w-full h-full object-cover opacity-60" />
                </div>

                <div className="absolute -bottom-16 left-8 flex items-end space-x-4">
                    <div className="relative">
                        <img src={profile.profilePic || 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png'} alt={profile.username} className="w-32 h-32 rounded-3xl border-4 border-slate-950 object-cover shadow-2xl" />
                        <div className={`absolute bottom-2 right-2 w-6 h-6 border-4 border-slate-950 rounded-full ${onlineUsers.some(u => u.userId === profile._id) ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]' : 'bg-slate-600'}`}></div>
                    </div>
                    <div className="mb-4">
                        <div className="flex items-center space-x-2">
                            <h2 className="text-3xl font-bold">{profile.displayName || profile.username}</h2>
                            {(profile.isVerified || profile.isAdmin) && (
                                <CheckCircle size={24} className="text-blue-500 fill-blue-500 text-white" />
                            )}
                            {onlineUsers.some(u => u.userId === profile._id) && (
                                <span className="bg-emerald-500/10 text-emerald-500 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/20 uppercase tracking-wider">Online</span>
                            )}
                        </div>
                        <p className="text-slate-400 text-sm">@{profile.username.toLowerCase()}</p>
                    </div>
                </div>

                <div className="absolute -bottom-12 right-0 flex items-center space-x-3">
                    {currentUser && currentUser.username === profile.username && !isViewAs ? (
                        <button
                            onClick={() => setShowEditModal(true)}
                            className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white border-none px-6 py-2.5 rounded-full font-bold transition-all shadow-lg shadow-purple-500/20"
                        >
                            <Edit3 size={18} />
                            <span>Edit Profile</span>
                        </button>
                    ) : (
                        <div className="flex space-x-2">
                            <button
                                onClick={() => {
                                    if (!isViewAs) navigate(`/messages/${profile._id}`);
                                }}
                                disabled={isViewAs}
                                className={`p-2.5 bg-slate-800 border border-slate-700 rounded-full transition-colors text-slate-300 ${isViewAs ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-700'}`}
                            >
                                <MessageCircle size={20} />
                            </button>
                            <button
                                onClick={() => {
                                    if (!isViewAs) handleFollow();
                                }}
                                disabled={isViewAs}
                                className={`px-8 py-2.5 rounded-full font-bold transition-all shadow-lg ${isFollowing
                                    ? 'bg-slate-800 border border-slate-700'
                                    : 'bg-white text-black'
                                    } ${isViewAs ? 'opacity-50 cursor-not-allowed' : isFollowing ? 'hover:bg-red-500/10 hover:text-red-500' : 'hover:bg-slate-200'}`}
                            >
                                {isFollowing ? 'Following' : 'Follow'}
                            </button>
                        </div>
                    )}

                    <div className="relative">
                        <button
                            onClick={() => setShowShareMenu(!showShareMenu)}
                            className="p-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full transition-colors text-slate-300"
                        >
                            <MoreVertical size={20} />
                        </button>

                        <AnimatePresence>
                            {showShareMenu && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                    className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-10"
                                >
                                    {currentUser && currentUser.username === profile.username && !isViewAs && (
                                        <button
                                            onClick={() => {
                                                setIsViewAs(true);
                                                setShowShareMenu(false);
                                            }}
                                            className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm"
                                        >
                                            <Eye size={16} />
                                            <span>View as Public</span>
                                        </button>
                                    )}
                                    <button onClick={() => handleShare('copy')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm">
                                        <Copy size={16} />
                                        <span>Copy Link</span>
                                    </button>
                                    <button onClick={() => handleShare('twitter')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm text-blue-400">
                                        <Twitter size={16} />
                                        <span>Share to Twitter</span>
                                    </button>
                                    <button className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm">
                                        <Share size={16} />
                                        <span>Other Options</span>
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Bio & Stats */}
            <div className="glass rounded-2xl p-6 mb-8 border border-slate-800">
                <p className="text-slate-200 mb-6 leading-relaxed">
                    {profile.bio || "This user hasn't added a bio yet."}
                </p>

                <div className="flex flex-wrap gap-6 mb-6">
                    {profile.work && (
                        <div className="flex items-center space-x-2 text-slate-400 text-sm">
                            <Briefcase size={16} />
                            <span>{profile.work}</span>
                        </div>
                    )}
                    {profile.school && (
                        <div className="flex items-center space-x-2 text-slate-400 text-sm">
                            <GraduationCap size={16} />
                            <span>Studies at {profile.school}</span>
                        </div>
                    )}
                    {profile.college && (
                        <div className="flex items-center space-x-2 text-slate-400 text-sm">
                            <GraduationCap size={16} />
                            <span>Went to {profile.college}</span>
                        </div>
                    )}
                    <div className="flex items-center space-x-2 text-slate-400 text-sm">
                        <Calendar size={16} />
                        <span>Joined {profile.createdAt ? format(new Date(profile.createdAt), 'MMMM yyyy') : 'Recently'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-slate-400 text-sm">
                        <LinkIcon size={16} />
                        <span className="text-blue-400 hover:underline cursor-pointer">socialpulse.me/{profile.username}</span>
                    </div>
                </div>

                <div className="flex space-x-8 border-t border-slate-800 pt-6">
                    <div className="text-center">
                        <p className="font-bold text-xl">{profile.following?.length || 0}</p>
                        <p className="text-slate-500 text-sm">Following</p>
                    </div>
                    <div className="text-center">
                        <p className="font-bold text-xl">{profile.followers?.length || 0}</p>
                        <p className="text-slate-500 text-sm">Followers</p>
                    </div>
                    <div className="text-center">
                        <p className="font-bold text-xl">{posts.length}</p>
                        <p className="text-slate-500 text-sm">Posts</p>
                    </div>
                </div>
            </div>

            {/* Posts Feed */}
            <div className="space-y-6">
                <h3 className="text-xl font-bold px-2">Posts</h3>
                {posts.map(post => (
                    <Post key={post._id} post={post} onPostDeleted={(id) => setPosts(posts.filter(p => p._id !== id))} />
                ))}
            </div>
            {showEditModal && (
                <EditProfileModal
                    profile={profile}
                    onClose={() => setShowEditModal(false)}
                    onUpdate={(updatedUser) => {
                        setProfile(updatedUser);
                        updateUser(updatedUser);
                        if (updatedUser.username !== username) {
                            navigate(`/profile/${updatedUser.username}`);
                        }
                    }}
                />
            )}

            <AnimatePresence>
                {showCopyFeedback && (
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-700/50 text-white px-6 py-3 rounded-full shadow-2xl flex items-center space-x-3 z-50 backdrop-blur-md"
                    >
                        <div className="bg-emerald-500 rounded-full p-1">
                            <Check size={14} className="text-white" />
                        </div>
                        <span className="font-medium text-sm">Link copied to clipboard</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Profile;
