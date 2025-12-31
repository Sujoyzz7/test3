import { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Image, Send, X, Paperclip, Loader2 } from 'lucide-react';

const CreatePost = ({ onPostCreated }) => {
    const [content, setContent] = useState('');
    const [images, setImages] = useState([]);
    const [uploading, setUploading] = useState(false);
    const { user } = useAuth();

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);
        const newImages = [];

        try {
            const token = localStorage.getItem('token');
            // Upload each file sequentially (or parallel using Promise.all)
            for (const file of files) {
                const formData = new FormData();
                formData.append('image', file);

                const { data } = await axios.post('http://localhost:5000/api/upload/upload', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${token}`
                    }
                });
                newImages.push(data.url);
            }
            setImages([...images, ...newImages]);
        } catch (error) {
            console.error('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content && images.length === 0) return;

        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://localhost:5000/api/posts',
                { content, images },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setContent('');
            setImages([]);
            onPostCreated(data);
        } catch (error) {
            console.error('Failed to create post', error);
        }
    };

    return (
        <div className="glass rounded-2xl p-6 mb-8 border border-slate-800 shadow-xl">
            <div className="flex space-x-4">
                <img src={user.profilePic} alt={user.username} className="w-12 h-12 rounded-full object-cover" />
                <form onSubmit={handleSubmit} className="flex-1">
                    <textarea
                        className="w-full bg-slate-800/30 border-none focus:ring-0 text-lg resize-none placeholder-slate-500 rounded-xl p-2"
                        placeholder="What's on your mind?"
                        rows="3"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                    ></textarea>

                    {images.length > 0 && (
                        <div className="mt-4 grid grid-cols-2 gap-2">
                            {images.map((img, idx) => (
                                <div key={idx} className="relative rounded-2xl overflow-hidden border border-slate-700 aspect-video bg-slate-900 group">
                                    <img src={img} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeImage(idx)}
                                        className="absolute top-2 right-2 bg-slate-950/80 p-2 rounded-full hover:bg-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-800">
                        <div className="flex space-x-2">
                            <label className="flex items-center space-x-2 text-slate-400 hover:text-blue-400 transition-colors px-4 py-2 rounded-xl hover:bg-blue-400/10 cursor-pointer">
                                <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" multiple />
                                {uploading ? <Loader2 size={18} className="animate-spin" /> : <Image size={20} />}
                                <span className="text-sm font-medium">Photo</span>
                            </label>
                            <button
                                type="button"
                                className="flex items-center space-x-2 text-slate-400 hover:text-purple-400 transition-colors px-4 py-2 rounded-xl hover:bg-purple-400/10"
                            >
                                <Paperclip size={20} />
                                <span className="text-sm font-medium">File</span>
                            </button>
                        </div>
                        <button
                            type="submit"
                            disabled={!content && images.length === 0}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2 rounded-full font-bold transition-all flex items-center space-x-2 shadow-lg shadow-blue-500/20"
                        >
                            <span>Post</span>
                            <Send size={18} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePost;
