import { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal, Trash2, Copy, Twitter, Flag, CheckCircle, Check, Smile, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import ReportModal from './ReportModal';

import ConfirmationModal from './ConfirmationModal';

const Post = ({ post, onPostDeleted }) => {
    const { user, onlineUsers } = useAuth();
    const [likes, setLikes] = useState(post.likes.length);
    const [isLiked, setIsLiked] = useState(post.likes.includes(user._id));
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState(post.comments || []);
    const [commentText, setCommentText] = useState('');
    const [showShareMenu, setShowShareMenu] = useState(false);
    const [showMoreMenu, setShowMoreMenu] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [showCopyFeedback, setShowCopyFeedback] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const handleLike = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/posts/${post._id}/like`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setIsLiked(!isLiked);
            setLikes(isLiked ? likes - 1 : likes + 1);
        } catch (error) {
            console.error('Failed to like post');
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post(`http://localhost:5000/api/posts/${post._id}/comment`, { text: commentText }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setComments(data.comments);
            setCommentText('');
        } catch (error) {
            console.error('Failed to add comment');
        }
    };

    const confirmDelete = async () => {
        try {
            const token = localStorage.getItem('token');
            await axios.delete(`http://localhost:5000/api/posts/${post._id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onPostDeleted(post._id);
        } catch (error) {
            console.error('Failed to delete post');
        }
    };

    const handleDeleteClick = () => {
        setShowDeleteModal(true);
        setShowMoreMenu(false);
    };

    const handleShare = (platform) => {
        const postUrl = `${window.location.origin}/profile/${post.user.username}`;
        if (platform === 'copy') {
            navigator.clipboard.writeText(postUrl);
            setShowCopyFeedback(true);
            setTimeout(() => setShowCopyFeedback(false), 2000);
        } else if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=Check out this post by ${post.user.username}&url=${encodeURIComponent(postUrl)}`);
        }
        setShowShareMenu(false);
    };

    const handleReport = () => {
        setShowReportModal(true);
        setShowMoreMenu(false);
    };

    return (
        <>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-2xl mb-6 overflow-hidden border border-slate-800/50 shadow-lg card-hover"
            >
                {/* Post Header */}
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <Link to={`/profile/${post.user.username}`} className="relative">
                            <img src={post.user.profilePic} alt={post.user.username} className="w-10 h-10 rounded-full object-cover border border-slate-700" />
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 border-2 border-slate-900 rounded-full ${onlineUsers.some(u => u.userId === post.user._id) ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-slate-600'}`}></div>
                        </Link>
                        <div>
                            <Link to={`/profile/${post.user.username}`} className="flex items-center space-x-1 hover:underline">
                                <h4 className="font-bold text-sm cursor-pointer">{post.user.displayName || post.user.username}</h4>
                                {(post.user.isVerified || post.user.isAdmin) && (
                                    <CheckCircle size={14} className="text-blue-500 fill-blue-500 text-white" />
                                )}
                            </Link>
                            <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(post.createdAt))} ago</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 relative">
                        <button
                            onClick={() => setShowMoreMenu(!showMoreMenu)}
                            className="p-2 hover:bg-slate-800 rounded-full text-slate-500 hover:text-white transition-colors"
                        >
                            <MoreHorizontal size={20} />
                        </button>

                        <AnimatePresence>
                            {showMoreMenu && (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                    className="absolute right-0 top-10 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-10"
                                >
                                    {user._id === post.user._id ? (
                                        <button onClick={handleDeleteClick} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-red-500/10 text-red-500 transition-colors text-sm">
                                            <Trash2 size={16} />
                                            <span>Delete Post</span>
                                        </button>
                                    ) : (
                                        <button onClick={handleReport} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm">
                                            <Flag size={16} />
                                            <span>Report Post</span>
                                        </button>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Post Content */}
                <div className="px-4 pb-3">
                    <p className="text-slate-200 leading-relaxed whitespace-pre-wrap">{post.content}</p>
                </div>

                {/* Post Images */}
                {post.images && post.images.length > 0 && (
                    <div className={`mt-2 grid gap-1 ${post.images.length === 1 ? 'grid-cols-1' : 'grid-cols-2'} bg-slate-900 border-y border-slate-800/50`}>
                        {post.images.map((img, idx) => (
                            <div key={idx} className="relative aspect-square overflow-hidden bg-slate-800">
                                <img src={img} alt={`Post ${idx}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                            </div>
                        ))}
                    </div>
                )}
                {/* Fallback for old single image posts */}
                {post.image && !post.images && (
                    <div className="mt-2 bg-slate-900 border-y border-slate-800/50">
                        <img src={post.image} alt="Post" className="w-full max-h-[500px] object-contain mx-auto" />
                    </div>
                )}

                {/* Post Stats & Actions */}
                <div className="p-4 border-t border-slate-800/50">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                            <button
                                onClick={handleLike}
                                className={`flex items-center space-x-2 transition-all group ${isLiked ? 'text-rose-500' : 'text-slate-400 hover:text-rose-500'}`}
                            >
                                <div className={`p-2 rounded-full group-hover:bg-rose-500/10 transition-colors`}>
                                    <Heart size={22} fill={isLiked ? 'currentColor' : 'none'} />
                                </div>
                                <span className="font-medium text-sm">{likes}</span>
                            </button>

                            <button
                                onClick={() => setShowComments(!showComments)}
                                className="flex items-center space-x-2 text-slate-400 hover:text-blue-500 transition-all group"
                            >
                                <div className="p-2 rounded-full group-hover:bg-blue-500/10 transition-colors">
                                    <MessageCircle size={22} />
                                </div>
                                <span className="font-medium text-sm">{comments.length}</span>
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setShowShareMenu(!showShareMenu)}
                                    className={`flex items-center space-x-2 transition-all group ${showShareMenu ? 'text-emerald-500' : 'text-slate-400 hover:text-emerald-500'}`}
                                >
                                    <div className="p-2 rounded-full group-hover:bg-emerald-500/10 transition-colors">
                                        <Share2 size={22} />
                                    </div>
                                </button>

                                <AnimatePresence>
                                    {showShareMenu && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                                            className="absolute bottom-full left-0 mb-2 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-10"
                                        >
                                            <button onClick={() => handleShare('copy')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm text-slate-300">
                                                <Copy size={16} />
                                                <span>Copy Post Link</span>
                                            </button>
                                            <button onClick={() => handleShare('twitter')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-slate-800 transition-colors text-sm text-blue-400">
                                                <Twitter size={16} />
                                                <span>Tweet Post</span>
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </div>

                    {/* Comments Section */}
                    <AnimatePresence>
                        {showComments && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="mt-4 pt-4 border-t border-slate-800/50"
                            >
                                <div className="space-y-4 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                    {comments.map((comment, index) => (
                                        <div key={index} className="flex space-x-3">
                                            {comment.user && (
                                                <Link to={`/profile/${comment.user.username}`} className="relative shrink-0">
                                                    <img src={comment.user.profilePic} alt={comment.user.username} className="w-8 h-8 rounded-full object-cover" />
                                                    <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-slate-900 rounded-full ${onlineUsers.some(u => u.userId === comment.user._id) ? 'bg-emerald-500' : 'bg-slate-600'}`}></div>
                                                </Link>
                                            )}
                                            <div className="bg-slate-800/50 p-3 rounded-2xl flex-1 border border-slate-700/50">
                                                <div className="flex justify-between items-center mb-1">
                                                    {comment.user ? (
                                                        <Link to={`/profile/${comment.user.username}`} className="flex items-center space-x-1 hover:underline">
                                                            <span className="font-bold text-xs">{comment.user.displayName || comment.user.username}</span>
                                                            {(comment.user.isVerified || comment.user.isAdmin) && (
                                                                <CheckCircle size={12} className="text-blue-500 fill-blue-500 text-white" />
                                                            )}
                                                        </Link>
                                                    ) : (
                                                        <span className="font-bold text-xs">Unknown User</span>
                                                    )}
                                                    <span className="text-[10px] text-slate-500">
                                                        {formatDistanceToNow(new Date(comment.createdAt))}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-slate-300">{comment.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <form onSubmit={handleComment} className="mt-4">
                                    <div className="flex items-start space-x-3">
                                        <img src={user.profilePic} alt={user.username} className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-700/50" />
                                        <div className="flex-1 relative">
                                            <div className="bg-slate-800/80 border border-slate-700/50 rounded-2xl focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500/50 transition-all overflow-hidden">
                                                <textarea
                                                    placeholder="Write a comment..."
                                                    className="w-full bg-transparent border-none focus:ring-0 px-4 py-3 text-sm resize-none placeholder-slate-500 max-h-32"
                                                    value={commentText}
                                                    onChange={(e) => setCommentText(e.target.value)}
                                                    rows={1}
                                                    onInput={(e) => {
                                                        e.target.style.height = 'auto';
                                                        e.target.style.height = e.target.scrollHeight + 'px';
                                                    }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && !e.shiftKey && commentText.trim()) {
                                                            e.preventDefault();
                                                            e.target.form.requestSubmit();
                                                        }
                                                    }}
                                                />
                                                {commentText && (
                                                    <div className="px-3 pb-2 flex items-center justify-between border-t border-slate-700/30 pt-2">
                                                        <button
                                                            type="button"
                                                            className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                                            title="Add emoji"
                                                        >
                                                            <Smile size={18} />
                                                        </button>
                                                        <button
                                                            type="submit"
                                                            disabled={!commentText.trim()}
                                                            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-lg text-sm font-bold transition-all shadow-lg shadow-blue-500/20"
                                                        >
                                                            <span>Post</span>
                                                            <Send size={14} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            {!commentText && (
                                                <div className="absolute right-3 top-3 flex items-center space-x-1">
                                                    <button
                                                        type="button"
                                                        className="p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors"
                                                        title="Add emoji"
                                                    >
                                                        <Smile size={18} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            <ReportModal
                isOpen={showReportModal}
                onClose={() => setShowReportModal(false)}
                postId={post._id}
            />

            <ConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={confirmDelete}
                title="Delete Post"
                message="Are you sure you want to delete this post? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                isDestructive={true}
            />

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
        </>
    );
};

export default Post;
