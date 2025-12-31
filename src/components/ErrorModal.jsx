import { motion, AnimatePresence } from 'framer-motion';
import { UserX, X, AlertCircle, RefreshCcw } from 'lucide-react';

const ErrorModal = ({ isOpen, onClose, message, title = "Action Failed" }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-[32px] overflow-hidden shadow-2xl relative"
                >
                    {/* Decorative Background */}
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-red-500/10 to-transparent"></div>

                    <button
                        onClick={onClose}
                        className="absolute top-6 right-6 p-2 text-slate-500 hover:text-white hover:bg-slate-800 rounded-full transition-all z-10"
                    >
                        <X size={20} />
                    </button>

                    <div className="p-10 text-center relative z-10">
                        <div className="mx-auto w-24 h-24 bg-red-500/10 rounded-3xl flex items-center justify-center mb-8 border border-red-500/20">
                            <UserX size={48} className="text-red-500" />
                        </div>

                        <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
                            {title}
                        </h2>

                        <div className="flex items-center justify-center space-x-2 text-red-400 bg-red-500/5 py-3 px-4 rounded-2xl mb-8 border border-red-500/10">
                            <AlertCircle size={18} className="shrink-0" />
                            <p className="text-sm font-medium">{message}</p>
                        </div>

                        <div className="space-y-3">
                            <button
                                onClick={onClose}
                                className="w-full bg-white text-slate-950 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all flex items-center justify-center space-x-2 shadow-xl"
                            >
                                <RefreshCcw size={18} />
                                <span>Try a different name</span>
                            </button>
                            <button
                                onClick={onClose}
                                className="w-full bg-slate-800 text-slate-400 font-bold py-4 rounded-2xl hover:bg-slate-700 hover:text-white transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default ErrorModal;
