import { useState } from 'react';
import { X, Upload, Check, Camera, Loader2 } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import ErrorModal from './ErrorModal';

const EditProfileModal = ({ profile, onClose, onUpdate }) => {
    const [bio, setBio] = useState(profile.bio || '');
    const [displayName, setDisplayName] = useState(profile.displayName || profile.username);
    const [username, setUsername] = useState(profile.username || '');
    const [profilePic, setProfilePic] = useState(profile.profilePic || '');
    const [coverPhoto, setCoverPhoto] = useState(profile.coverPhoto || '');
    const [work, setWork] = useState(profile.work || '');
    const [school, setSchool] = useState(profile.school || '');
    const [college, setCollege] = useState(profile.college || '');
    const [loading, setLoading] = useState(false);
    const [uploadingField, setUploadingField] = useState(null); // 'profile' or 'cover'
    const [showTakenModal, setShowTakenModal] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const handleFileUpload = async (e, field) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingField(field);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://localhost:5000/api/upload/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            if (field === 'profile') setProfilePic(data.url);
            else setCoverPhoto(data.url);
        } catch (error) {
            console.error('Upload failed');
        } finally {
            setUploadingField(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const { data } = await axios.put('http://localhost:5000/api/users/profile', {
                bio,
                displayName,
                username,
                profilePic,
                coverPhoto,
                work,
                school,
                college
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            onUpdate(data);
            onClose();
        } catch (error) {
            const msg = error.response?.data?.message || 'Failed to update profile';
            if (msg.toLowerCase().includes('taken')) {
                setErrorMsg(msg);
                setShowTakenModal(true);
            } else {
                console.error('Failed to update profile:', error.response?.data || error);
                alert(msg);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl my-8"
            >
                <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 sticky top-0 z-10">
                    <h2 className="text-xl font-bold">Edit Profile</h2>
                    <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                    {/* Cover Photo */}
                    <div className="space-y-4">
                        <label className="text-sm font-semibold text-slate-400 flex items-center space-x-2">
                            <Camera size={16} />
                            <span>Cover Photo</span>
                        </label>
                        <div className="relative h-40 w-full rounded-2xl overflow-hidden border-2 border-slate-800 bg-slate-900 group">
                            <img src={coverPhoto} className="w-full h-full object-cover transition-all group-hover:scale-105" />
                            <label className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-all backdrop-blur-sm">
                                <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'cover')} accept="image/*" />
                                {uploadingField === 'cover' ? <Loader2 className="animate-spin text-white" /> : <Upload className="text-white" />}
                            </label>
                        </div>
                    </div>

                    {/* Profile Pic */}
                    <div className="flex items-center space-x-6">
                        <div className="relative group">
                            <div className="w-24 h-24 rounded-[32px] overflow-hidden border-4 border-slate-800 bg-slate-900 shadow-xl">
                                <img src={profilePic} className="w-full h-full object-cover transition-all group-hover:scale-110" />
                            </div>
                            <label className="absolute inset-0 bg-slate-950/40 rounded-[32px] opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-all backdrop-blur-sm">
                                <input type="file" className="hidden" onChange={(e) => handleFileUpload(e, 'profile')} accept="image/*" />
                                {uploadingField === 'profile' ? <Loader2 className="animate-spin text-white" /> : <Upload className="text-white" size={20} />}
                            </label>
                        </div>
                        <div className="flex-1">
                            <h4 className="text-lg font-bold">Profile Picture</h4>
                            <p className="text-xs text-slate-500">Best at 400x400. Square format recommended.</p>
                        </div>
                    </div>

                    {/* Name */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">Display Name</label>
                        <input
                            type="text"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                            placeholder="Your full name..."
                        />
                    </div>

                    {/* Username */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">Username (@handle)</label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono">@</span>
                            <input
                                type="text"
                                value={username}
                                required
                                onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, '').replace(/[^a-z0-9_]/g, ''))}
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all font-mono"
                                placeholder="username"
                            />
                        </div>
                        <div className="flex flex-col space-y-1">
                            <p className="text-[10px] text-slate-500">Only letters, numbers, and underscores allowed.</p>
                            <p className="text-[10px] text-amber-500/80 font-medium">⚠️ Changing this will change your public profile link!</p>
                        </div>
                    </div>

                    {/* Bio */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all min-h-[100px] resize-none"
                            placeholder="Tell us about yourself..."
                        />
                    </div>

                    {/* Work */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">Work</label>
                        <input
                            type="text"
                            value={work}
                            onChange={(e) => setWork(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                            placeholder="e.g., Software Engineer at Google"
                        />
                    </div>

                    {/* School */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">School</label>
                        <input
                            type="text"
                            value={school}
                            onChange={(e) => setSchool(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                            placeholder="e.g., Lincoln High School"
                        />
                    </div>

                    {/* College */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-400">College</label>
                        <input
                            type="text"
                            value={college}
                            onChange={(e) => setCollege(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                            placeholder="e.g., MIT"
                        />
                    </div>

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading || !!uploadingField}
                            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <Check size={20} />
                                    <span>{uploadingField ? 'Uploading...' : 'Save Changes'}</span>
                                </>
                            )}
                        </button>
                    </div>

                </form>
            </motion.div>

            <ErrorModal
                isOpen={showTakenModal}
                onClose={() => setShowTakenModal(false)}
                title="Username Taken"
                message={errorMsg || `The username "${username}" is already claimed. Please try something else.`}
            />
        </div>
    );
};

export default EditProfileModal;
