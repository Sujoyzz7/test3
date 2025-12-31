import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, ChevronRight, Activity, CheckCircle } from 'lucide-react';
import axios from 'axios';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [demoToken, setDemoToken] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setMessage('');

        try {
            const { data } = await axios.post('http://localhost:5000/api/auth/forgotpassword', { email });
            setMessage(data.message);
            if (data.resetToken) {
                setDemoToken(data.resetToken);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950 p-6 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-transparent"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md glass p-8 sm:p-12 rounded-3xl border border-slate-800 shadow-2xl relative z-10"
            >
                <div className="mb-10 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-2xl mb-6 text-blue-500">
                        <Activity size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-3">Reset Password</h2>
                    <p className="text-slate-400">Enter your email and we'll send you a link to reset your password.</p>
                </div>

                {message ? (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center"
                    >
                        <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-500 p-4 rounded-2xl mb-8 flex flex-col items-center">
                            <CheckCircle size={40} className="mb-2" />
                            <p className="font-medium">{message}</p>
                        </div>

                        {demoToken && (
                            <div className="mb-8 p-4 bg-slate-900 border border-slate-800 rounded-2xl">
                                <p className="text-xs text-slate-500 mb-2 uppercase font-bold tracking-wider">Demo Reset Link:</p>
                                <Link
                                    to={`/resetpassword/${demoToken}`}
                                    className="text-blue-400 text-sm hover:underline break-all"
                                >
                                    http://localhost:5173/resetpassword/{demoToken}
                                </Link>
                            </div>
                        )}

                        <Link to="/login" className="inline-flex items-center text-slate-400 hover:text-white transition-colors">
                            <ArrowLeft size={18} className="mr-2" />
                            Back to Login
                        </Link>
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-4 rounded-xl text-sm">
                                {error}
                            </div>
                        )}

                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-300 ml-1">Email Address</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
                                <input
                                    type="email"
                                    className="w-full bg-slate-900/50 border border-slate-800 rounded-2xl px-12 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all text-white placeholder-slate-600"
                                    placeholder="your@email.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-blue-500/20 flex items-center justify-center space-x-2 h-14"
                        >
                            {isLoading ? (
                                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <span>Send Reset Link</span>
                                    <ChevronRight size={20} />
                                </>
                            )}
                        </button>

                        <div className="text-center">
                            <Link to="/login" className="inline-flex items-center text-slate-500 hover:text-white transition-colors text-sm font-medium">
                                <ArrowLeft size={16} className="mr-2" />
                                Back to Sign In
                            </Link>
                        </div>
                    </form>
                )}
            </motion.div>
        </div>
    );
};

export default ForgotPassword;
