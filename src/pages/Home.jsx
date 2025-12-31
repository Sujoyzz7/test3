import { useState, useEffect } from 'react';
import axios from 'axios';
import CreatePost from '../components/CreatePost';
import Stories from '../components/Stories';
import Post from '../components/Post';
import { motion } from 'framer-motion';

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/posts', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setPosts(data);
        } catch (error) {
            console.error('Failed to fetch posts');
        } finally {
            setLoading(false);
        }
    };

    const handlePostCreated = (newPost) => {
        setPosts([newPost, ...posts]);
    };

    const handlePostDeleted = (postId) => {
        setPosts(posts.filter(p => p._id !== postId));
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="max-w-2xl mx-auto"
        >
            <Stories />
            <CreatePost onPostCreated={handlePostCreated} />

            {loading ? (
                <div className="flex justify-center py-10">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : posts.length > 0 ? (
                <div className="space-y-6">
                    {posts.map(post => (
                        <Post key={post._id} post={post} onPostDeleted={handlePostDeleted} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 glass rounded-2xl border border-slate-800">
                    <h3 className="text-xl font-bold mb-2">The pulse is quiet</h3>
                    <p className="text-slate-500">Be the first one to share something with the world!</p>
                </div>
            )}
        </motion.div>
    );
};

export default Home;
