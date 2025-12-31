import { useState } from 'react';
import { X, ChevronRight, AlertTriangle, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const ReportModal = ({ isOpen, onClose, postId }) => {
    const [step, setStep] = useState(1);
    const [selectedReason, setSelectedReason] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Facebook-style report reasons
    const reportReasons = [
        { id: 'Nudity', label: 'Nudity', description: 'Sexual parts or sexual activity' },
        { id: 'Violence', label: 'Violence', description: 'Real-world physical injury or damage' },
        { id: 'Harassment', label: 'Harassment', description: 'Bullying or harassment directed at someone' },
        { id: 'Suicide or self-injury', label: 'Suicide or self-injury', description: 'Promoting or encouraging self-harm' },
        { id: 'False information', label: 'False information', description: 'Misleading or fake news' },
        { id: 'Spam', label: 'Spam', description: 'Misleading or repetitive content' },
        { id: 'Unauthorized sales', label: 'Unauthorized sales', description: 'Promoting regulated goods like drugs' },
        { id: 'Hate speech', label: 'Hate speech', description: 'Violent or dehumanizing speech' },
        { id: 'Terrorism', label: 'Terrorism', description: 'Terrorist organizations or propaganda' },
        { id: 'Gross content', label: 'Gross content', description: 'Shocking, graphic or sadistic content' },
        { id: 'Other', label: 'Something else', description: 'It does not fit into any of the above categories' }
    ];

    const handleReasonSelect = (reason) => {
        setSelectedReason(reason);
        setStep(2);
    };

    const handleSubmitReport = async () => {
        setIsSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('http://localhost:5000/api/reports', {
                postId,
                reason: selectedReason.id
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStep(3); // Success step
        } catch (error) {
            console.error('Failed to submit report', error);
            // Optionally show error state
            alert(error.response?.data?.message || 'Failed to submit report');
            onClose();
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-slate-900 w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">Report</h3>
                    <button onClick={onClose} className="p-1 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="max-h-[70vh] overflow-y-auto custom-scrollbar">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="p-4"
                            >
                                <div className="mb-4">
                                    <h4 className="font-bold text-slate-200 mb-1">Please select a problem</h4>
                                    <p className="text-sm text-slate-400">If someone is in immediate danger, get help before reporting to us. Don't wait.</p>
                                </div>
                                <div className="space-y-1">
                                    {reportReasons.map((reason) => (
                                        <button
                                            key={reason.id}
                                            onClick={() => handleReasonSelect(reason)}
                                            className="w-full flex items-center justify-between p-3 hover:bg-slate-800 rounded-xl transition-colors text-left group"
                                        >
                                            <span className="text-slate-300 font-medium group-hover:text-white">{reason.label}</span>
                                            <ChevronRight size={18} className="text-slate-600 group-hover:text-slate-400" />
                                        </button>
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="p-4"
                            >
                                <div className="mb-6">
                                    <h4 className="font-bold text-slate-200 mb-2">You selected: {selectedReason?.label}</h4>
                                    <p className="text-sm text-slate-400 mb-4">You are about to report this post for <strong>{selectedReason?.label}</strong>. Is this correct?</p>
                                    <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                                        <div className="flex items-start space-x-3">
                                            <AlertTriangle className="text-yellow-500 shrink-0 mt-0.5" size={20} />
                                            <p className="text-xs text-slate-400">
                                                We remove posts that violate our Community Standards. We don't notify the person who posted it that you reported them.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex space-x-3">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="flex-1 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-medium transition-colors"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handleSubmitReport}
                                        disabled={isSubmitting}
                                        className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors disabled:opacity-50"
                                    >
                                        {isSubmitting ? 'Submitting...' : 'Submit Report'}
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="p-8 text-center"
                            >
                                <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle className="text-emerald-500" size={32} />
                                </div>
                                <h4 className="font-bold text-lg text-white mb-2">Thanks for letting us know</h4>
                                <p className="text-slate-400 text-sm mb-6">
                                    Your feedback helps us keep the community safe.
                                </p>
                                <button
                                    onClick={onClose}
                                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors"
                                >
                                    Done
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default ReportModal;
