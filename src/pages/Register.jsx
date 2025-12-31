import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, ChevronRight, Activity, ShieldCheck } from 'lucide-react';
import ErrorModal from '../components/ErrorModal';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showTakenModal, setShowTakenModal] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            return setError('Passwords do not match');
        }

        setIsLoading(true);
        try {
            await register(formData.username, formData.email, formData.password);
            navigate('/');
        } catch (err) {
            const msg = err.response?.data?.message || '';
            if (msg.toLowerCase().includes('exist') || msg.toLowerCase().includes('taken')) {
                setShowTakenModal(true);
            } else {
                setError(msg || 'Registration failed. Please try again.');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 flex overflow-hidden bg-slate-950">
            {/* Left Side: Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto relative">
                <div className="absolute top-0 left-0 p-8">
                    <Link to="/login" className="flex items-center space-x-2 text-sm font-medium text-slate-500 hover:text-white transition-colors">
                        <Activity size={18} className="text-blue-500" />
                        <span>SocialPulse</span>
                    </Link>
                </div>

                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="w-full max-w-md my-12"
                >
                    <div className="mb-10 text-center lg:text-left">
                        <h2 className="text-4xl font-bold text-white mb-3">Get Started</h2>
                        <p className="text-slate-400">Join the pulse and connect with creators worldwide.</p>
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-2xl mb-8 text-sm"
                        >
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300 ml-1">Username</label>
                            <div className="relative group">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-500 transition-colors" size={20} />
                                <input
                                    name="username"
                                    type="text"
                                    className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-12 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-white placeholder-slate-600"
                                    placeholder="johndoe"
                                    value={formData.username}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300 ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-500 transition-colors" size={20} />
                                <input
                                    name="email"
                                    type="email"
                                    className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-12 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-white placeholder-slate-600"
                                    placeholder="name@example.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300 ml-1">Password</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-500 transition-colors" size={20} />
                                    <input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-12 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-white placeholder-slate-600"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-300 ml-1">Confirm</label>
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-purple-500 transition-colors" size={20} />
                                    <input
                                        name="confirmPassword"
                                        type={showPassword ? "text" : "password"}
                                        className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-12 py-4 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all text-white placeholder-slate-600"
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-purple-500/20 flex items-center justify-center space-x-2 group h-14 mt-6"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <span>Create Account</span>
                                    <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 flex items-start space-x-3 p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50">
                        <ShieldCheck className="text-emerald-500 shrink-0" size={20} />
                        <p className="text-xs text-slate-500 leading-relaxed">
                            By creating an account, you agree to our <Link to="/terms" className="text-blue-500 hover:underline">Terms of Service</Link> and Privacy Policy. Your data is encrypted and secure with SocialPulse.
                        </p>
                    </div>

                    <p className="mt-8 text-center text-slate-400">
                        Already a member? <Link to="/login" className="text-white font-bold hover:text-purple-400 transition-colors">Sign in here</Link>
                    </p>
                </motion.div>
            </div>

            {/* Right Side: Branding/Visual */}
            <div className="hidden lg:flex w-1/2 relative flex-col items-center justify-center p-12 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-bl from-purple-600/20 via-pink-600/20 to-transparent"></div>

                {/* Animated Background Elements */}
                <motion.div
                    animate={{
                        y: [-20, 20, -20],
                        opacity: [0.1, 0.3, 0.1]
                    }}
                    transition={{ duration: 15, repeat: Infinity }}
                    className="absolute top-1/4 -right-20 w-96 h-96 bg-purple-500/30 rounded-full blur-[100px]"
                />

                <div className="relative z-10 text-left max-w-lg">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-6"
                    >
                        <h2 className="text-5xl font-extrabold text-white leading-tight">
                            Build your profile. <br />
                            <span className="text-purple-500">Share your story.</span>
                        </h2>
                        <ul className="space-y-4">
                            {[
                                "Discover trending creators in your area",
                                "Share high-quality images and stories",
                                "Connect with like-minded individuals",
                                "Experience a secure & private network"
                            ].map((text, i) => (
                                <motion.li
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.5 + (i * 0.1) }}
                                    key={i}
                                    className="flex items-center space-x-3 text-slate-300"
                                >
                                    <div className="w-6 h-6 rounded-full bg-purple-500/20 flex items-center justify-center">
                                        <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                                    </div>
                                    <span className="font-medium">{text}</span>
                                </motion.li>
                            ))}
                        </ul>
                    </motion.div>
                </div>

                {/* Testimonial/Social Proof */}
                <div className="absolute bottom-12 right-12 glass p-6 rounded-3xl border border-slate-700/50 max-w-xs transition-transform hover:-rotate-1">
                    <p className="text-slate-300 text-sm italic mb-4">
                        "The interface is so smooth, it's easily the best social platform I've used this year."
                    </p>
                    <div className="flex items-center space-x-3">
                        <img src="https://i.pravatar.cc/150?u=99" className="w-10 h-10 rounded-full object-cover" alt="Avatar" />
                        <div>
                            <p className="text-white text-xs font-bold">Alex Rivera</p>
                            <p className="text-slate-500 text-[10px]">Professional Photographer</p>
                        </div>
                    </div>
                </div>
            </div>

            <ErrorModal
                isOpen={showTakenModal}
                onClose={() => setShowTakenModal(false)}
                title="Nickname Taken"
                message={`The username "${formData.username}" is already in use by another pulse. Please choose a unique one.`}
            />
        </div>
    );
};

export default Register;
