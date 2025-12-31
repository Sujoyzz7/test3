import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Search, MessageCircle, MoreVertical, Phone, Video, Info, UserPlus, X, Image, Loader } from 'lucide-react';
import { io } from 'socket.io-client';
import { formatDistanceToNow } from 'date-fns';

const Messages = () => {
    const { userId: paramUserId } = useParams();
    const { user: currentUser } = useAuth();
    const [chats, setChats] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState(null);
    const [showNewChat, setShowNewChat] = useState(false);
    const [following, setFollowing] = useState([]);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!currentUser) return;
        const newSocket = io('http://localhost:5000');
        setSocket(newSocket);
        newSocket.emit('join', currentUser._id);

        return () => newSocket.close();
    }, [currentUser]);

    useEffect(() => {
        if (!socket || !currentUser) return;
        socket.on(`message-${currentUser._id}`, (msg) => {
            if (selectedChat && (msg.sender._id === selectedChat.user._id || msg.recipient === selectedChat.user._id)) {
                setMessages(prev => [...prev, msg]);
            }
            fetchChats(); // Update chat list with latest message
        });
        return () => socket.off(`message-${currentUser._id}`);
    }, [socket, selectedChat, currentUser]);

    useEffect(() => {
        if (currentUser) {
            fetchChats();
            fetchFollowing();
            if (paramUserId) {
                // If we have a userId in URL, initialize that chat
                fetchTargetUser(paramUserId);
            }
        }
    }, [currentUser, paramUserId]);

    useEffect(() => {
        if (selectedChat) {
            fetchMessages(selectedChat.user._id);
        }
    }, [selectedChat]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchChats = async () => {
        if (!currentUser) return;
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get('http://localhost:5000/api/messages/chats', {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Reformat chats to consistent format
            const formattedChats = data.map(chat => {
                const otherUser = chat.sender._id === currentUser._id ? chat.recipient : chat.sender;
                return {
                    user: otherUser,
                    lastMessage: chat.text,
                    timestamp: chat.createdAt
                };
            });
            setChats(formattedChats);
        } catch (error) {
            console.error('Failed to fetch chats');
        } finally {
            setLoading(false);
        }
    };

    const fetchFollowing = async () => {
        try {
            const token = localStorage.getItem('token');
            // We can reuse search or a profile endpoint. For now, let's assume we can get profile info
            const { data } = await axios.get(`http://localhost:5000/api/users/profile/${currentUser.username}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.error('Failed to fetch following');
        }
    };

    const fetchTargetUser = async (uid) => {
        try {
            const token = localStorage.getItem('token');
            // We'll need a way to get user by ID. For now search might work if we filter, 
            // but let's assume we'll add /api/users/profile/id/:id
            const { data } = await axios.get(`http://localhost:5000/api/users/profile/id/${uid}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSelectedChat({
                user: data,
                lastMessage: '',
                timestamp: new Date()
            });
        } catch (error) {
            console.error('Failed to fetch target user');
        }
    };

    const fetchMessages = async (recipientId) => {
        try {
            const token = localStorage.getItem('token');
            const { data } = await axios.get(`http://localhost:5000/api/messages/${recipientId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setMessages(data);
        } catch (error) {
            console.error('Failed to fetch messages');
        }
    };

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if ((!newMessage.trim() && !image) || !selectedChat) return;

        let imageUrl = null;

        try {
            if (image) {
                setUploading(true);
                const formData = new FormData();
                formData.append('image', image);

                const uploadRes = await axios.post('http://localhost:5000/api/upload', formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    }
                });
                imageUrl = uploadRes.data.imageUrl;
            }

            const token = localStorage.getItem('token');
            const { data } = await axios.post('http://localhost:5000/api/messages', {
                recipient: selectedChat.user._id,
                text: newMessage,
                image: imageUrl
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessages([...messages, data]);
            setNewMessage('');
            setImage(null);
            setPreview(null);
            setUploading(false);
            fetchChats();
        } catch (error) {
            console.error('Failed to send message', error);
            setUploading(false);
        }
    };

    const startNewChat = (user) => {
        setSelectedChat({
            user,
            lastMessage: '',
            timestamp: new Date()
        });
        setShowNewChat(false);
    };

    return (
        <div className="h-[calc(100vh-100px)] flex bg-glass backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
            {/* Sidebar */}
            <div className="w-80 border-r border-white/5 flex flex-col bg-slate-900/40">
                <div className="p-6 border-b border-white/5">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Messages</h1>
                        <button
                            onClick={() => setShowNewChat(true)}
                            className="w-8 h-8 flex items-center justify-center bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-full transition-all hover:scale-105"
                            title="New Message"
                        >
                            <UserPlus size={18} />
                        </button>
                    </div>
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={16} />
                        <input
                            type="text"
                            placeholder="Search conversations..."
                            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/50 outline-none transition-all placeholder:text-slate-600"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto relative custom-scrollbar">
                    <AnimatePresence>
                        {showNewChat && (
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -50 }}
                                className="absolute inset-0 z-20 bg-slate-900/95 backdrop-blur-md p-4"
                            >
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="font-bold text-lg">New Chat</h3>
                                    <button onClick={() => setShowNewChat(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                        <X size={18} />
                                    </button>
                                </div>
                                <div className="text-center py-12">
                                    <div className="w-16 h-16 bg-blue-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Search size={24} className="text-blue-500" />
                                    </div>
                                    <p className="text-slate-400 text-sm mb-4">Search for users to start chatting</p>
                                    <Link to="/search" className="inline-block bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full text-sm font-bold transition-transform hover:scale-105">
                                        Go to Search
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {loading ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader size={24} className="animate-spin text-blue-500" />
                        </div>
                    ) : chats.length > 0 ? (
                        chats.map((chat, idx) => (
                            <button
                                key={idx}
                                onClick={() => setSelectedChat(chat)}
                                className={`w-full p-4 flex items-center space-x-4 transition-all hover:bg-white/5 border-l-4 ${selectedChat?.user._id === chat.user._id ? 'bg-blue-500/10 border-blue-500' : 'border-transparent'}`}
                            >
                                <div className="relative">
                                    <img src={chat.user.profilePic} alt={chat.user.username} className="w-12 h-12 rounded-full object-cover ring-2 ring-white/10" />
                                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full"></div>
                                </div>
                                <div className="flex-1 min-w-0 text-left">
                                    <div className="flex justify-between items-baseline mb-1">
                                        <h4 className="font-bold text-sm truncate text-slate-200">{chat.user.username}</h4>
                                        <span className="text-[10px] text-slate-500 font-medium">
                                            {formatDistanceToNow(new Date(chat.timestamp), { addSuffix: false })}
                                        </span>
                                    </div>
                                    <p className={`text-xs truncate ${selectedChat?.user._id === chat.user._id ? 'text-blue-300' : 'text-slate-500'}`}>
                                        {chat.lastMessage || 'Shared an image'}
                                    </p>
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="text-center py-12 px-6">
                            <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                                <MessageCircle size={20} className="text-slate-600" />
                            </div>
                            <p className="text-slate-500 text-sm">No conversations yet</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-slate-900/60 relative">
                {selectedChat ? (
                    <>
                        {/* Header */}
                        <div className="h-20 px-6 border-b border-white/5 flex items-center justify-between bg-slate-900/50 backdrop-blur-sm">
                            <Link to={`/profile/${selectedChat.user.username}`} className="flex items-center space-x-4 group">
                                <div className="relative">
                                    <img src={selectedChat.user.profilePic} alt={selectedChat.user.username} className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10 group-hover:ring-blue-500/50 transition-all" />
                                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-900 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-100 group-hover:text-blue-400 transition-colors">{selectedChat.user.displayName || selectedChat.user.username}</h4>
                                    <span className="text-xs text-emerald-500 font-medium flex items-center">
                                        Available
                                    </span>
                                </div>
                            </Link>
                            <div className="flex items-center space-x-1 text-slate-400">
                                <button className="p-2.5 hover:bg-white/5 rounded-full transition-colors"><Phone size={18} /></button>
                                <button className="p-2.5 hover:bg-white/5 rounded-full transition-colors"><Video size={18} /></button>
                                <button className="p-2.5 hover:bg-white/5 rounded-full transition-colors"><MoreVertical size={18} /></button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar scroll-smooth">
                            {messages.map((msg, idx) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={idx}
                                    className={`flex ${msg.sender._id === currentUser._id ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex items-end max-w-[70%] space-x-2 ${msg.sender._id === currentUser._id ? 'flex-row-reverse space-x-reverse' : ''}`}>
                                        {msg.sender._id !== currentUser._id && (
                                            <img src={msg.sender.profilePic} className="w-6 h-6 rounded-full mb-1" />
                                        )}
                                        <div className={`p-4 rounded-2xl shadow-lg ${msg.sender._id === currentUser._id
                                            ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-sm'
                                            : 'bg-slate-800 text-slate-200 rounded-bl-sm border border-slate-700/50'
                                            }`}>
                                            {msg.image && (
                                                <div className="mb-3 overflow-hidden rounded-lg">
                                                    <img src={msg.image} alt="Shared" className="w-full max-h-60 object-cover hover:scale-105 transition-transform duration-500 cursor-pointer" />
                                                </div>
                                            )}
                                            {msg.text && <p className="text-sm leading-relaxed">{msg.text}</p>}
                                            <p className={`text-[10px] mt-1 text-right ${msg.sender._id === currentUser._id ? 'text-blue-200/70' : 'text-slate-500'}`}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 bg-slate-900/80 backdrop-blur-md border-t border-white/5">
                            {preview && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 relative inline-block group"
                                >
                                    <img src={preview} alt="Preview" className="h-24 w-24 rounded-xl object-cover border-2 border-blue-500/50 shadow-lg" />
                                    <button
                                        onClick={() => {
                                            setImage(null);
                                            setPreview(null);
                                        }}
                                        className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1.5 text-white shadow-lg transform group-hover:scale-110 transition-transform"
                                    >
                                        <X size={12} />
                                    </button>
                                </motion.div>
                            )}
                            <form
                                onSubmit={handleSendMessage}
                                className="flex items-center space-x-3 bg-slate-800/80 p-2 rounded-2xl border border-slate-700/50 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-500/50 transition-all shadow-lg"
                            >
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-3 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all"
                                >
                                    <Image size={20} />
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleImageChange}
                                    className="hidden"
                                    accept="image/*"
                                />
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type a message..."
                                    className="flex-1 bg-transparent border-none focus:ring-0 px-2 text-slate-200 placeholder-slate-500"
                                />
                                <button
                                    type="submit"
                                    disabled={uploading || (!newMessage.trim() && !image)}
                                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-all shadow-lg shadow-blue-500/20 active:scale-95"
                                >
                                    {uploading ? <Loader size={18} className="animate-spin" /> : <Send size={18} />}
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-900/40">
                        <div className="w-32 h-32 bg-gradient-to-tr from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center mb-6 animate-pulse">
                            <MessageCircle size={64} className="text-blue-400" />
                        </div>
                        <h2 className="text-3xl font-bold text-white mb-2">Welcome to Messages</h2>
                        <p className="text-slate-400 max-w-sm mb-8">
                            Select a conversation from the sidebar or start a new chat to connect with friends.
                        </p>
                        <button
                            onClick={() => setShowNewChat(true)}
                            className="bg-white text-slate-900 px-8 py-3 rounded-full font-bold hover:bg-blue-50 transition-colors shadow-xl"
                        >
                            Start Messaging
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Messages;

