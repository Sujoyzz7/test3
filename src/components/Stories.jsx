import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Stories = () => {
    const { user: currentUser } = useAuth();
    const [stories, setStories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeStoryGroup, setActiveStoryGroup] = useState(null);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchStories();
    }, []);

    const fetchStories = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/stories', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStories(data);
        } catch (error) {
            console.error('Failed to fetch stories');
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const token = localStorage.getItem('token');
            // Upload to Cloudinary
            const { data: uploadData } = await axios.post('http://localhost:5000/api/upload/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });

            // Create Story
            await axios.post('http://localhost:5000/api/stories', { image: uploadData.url }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            fetchStories();
        } catch (error) {
            console.error('Story upload failed');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="mb-8 overflow-hidden">
            <div className="flex space-x-4 overflow-x-auto pb-4 custom-scrollbar">
                {/* Add Story */}
                <div className="flex-shrink-0 text-center space-y-2">
                    <label className="relative block cursor-pointer group">
                        <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                        <div className="w-20 h-20 rounded-3xl border-2 border-dashed border-slate-700 flex items-center justify-center bg-slate-900/50 hover:border-blue-500 transition-all overflow-hidden group-hover:scale-95 duration-300">
                            {uploading ? (
                                <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <Plus size={24} className="text-slate-500 group-hover:text-blue-500" />
                            )}
                        </div>
                        <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-lg p-1 border-2 border-slate-950 text-white">
                            <Plus size={12} />
                        </div>
                    </label>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Your Story</span>
                </div>

                {/* Story List */}
                {stories.map((group, idx) => (
                    <motion.button
                        key={idx}
                        onClick={() => setActiveStoryGroup(group)}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="flex-shrink-0 text-center space-y-2 group"
                    >
                        <div className="relative p-1 rounded-3xl bg-gradient-to-tr from-blue-500 to-purple-500 group-hover:from-purple-500 group-hover:to-pink-500 transition-all">
                            <div className="p-1 bg-slate-950 rounded-[22px]">
                                <img src={group.user.profilePic} alt={group.user.username} className="w-16 h-16 rounded-[18px] object-cover group-hover:rotate-3 transition-transform" />
                            </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate w-20 block">{group.user.username}</span>
                    </motion.button>
                ))}
            </div>

            {/* Story Viewer Modal */}
            <AnimatePresence>
                {activeStoryGroup && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-slate-950/95 flex items-center justify-center backdrop-blur-3xl"
                    >
                        <button onClick={() => setActiveStoryGroup(null)} className="absolute top-8 right-8 text-white hover:rotate-90 transition-transform bg-slate-900/50 p-3 rounded-full border border-slate-800">
                            <X size={24} />
                        </button>

                        <div className="relative w-full max-w-lg aspect-[9/16] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-800">
                            <img src={activeStoryGroup.stories[0].image} className="w-full h-full object-cover" />

                            {/* Progress bar */}
                            <div className="absolute top-4 left-4 right-4 flex space-x-1">
                                {activeStoryGroup.stories.map((_, i) => (
                                    <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                                        <div className="h-full bg-white w-full animate-story-progress origin-left"></div>
                                    </div>
                                ))}
                            </div>

                            <div className="absolute top-8 left-4 flex items-center space-x-3">
                                <img src={activeStoryGroup.user.profilePic} className="w-10 h-10 rounded-xl border-2 border-white/20" />
                                <div>
                                    <h4 className="text-white font-bold shadow-sm">{activeStoryGroup.user.username}</h4>
                                    <span className="text-white/60 text-xs">2 hours ago</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Stories;
