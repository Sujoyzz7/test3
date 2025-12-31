import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Scale, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TermsOfService = () => {
    const lastUpdated = "December 28, 2025";

    const sections = [
        {
            icon: <Scale className="text-blue-500" />,
            title: "1. Acceptance of Terms",
            content: "By accessing and using SocialPulse, you agree to be bound by these Terms of Service. If you do not agree to all of these terms, do not use the platform. We reserve the right to update these terms at any time."
        },
        {
            icon: <Lock className="text-purple-500" />,
            title: "2. User Accounts",
            content: "You are responsible for maintaining the confidentiality of your account password and for all activities that occur under your account. You must be at least 13 years old to use SocialPulse."
        },
        {
            icon: <Shield className="text-emerald-500" />,
            title: "3. User Conduct",
            content: "You agree not to post content that is illegal, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, or invasive of another's privacy. We reserve the right to remove any content that violates these policies."
        },
        {
            icon: <Eye className="text-amber-500" />,
            title: "4. Intellectual Property",
            content: "You retain all rights to the content you post. However, by posting on SocialPulse, you grant us a worldwide, non-exclusive, royalty-free license to use, copy, reproduce, process, and display your content."
        }
    ];

    return (
        <div className="min-h-screen pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-slate-950">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-3xl mx-auto"
            >
                {/* Back Link */}
                <Link to="/login" className="inline-flex items-center text-slate-500 hover:text-white transition-colors mb-8 group">
                    <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                    Back to Login
                </Link>

                <div className="glass rounded-3xl p-8 sm:p-12 border border-slate-800 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Scale size={120} />
                    </div>

                    <h1 className="text-4xl sm:text-5xl font-black text-white mb-4">Terms of <span className="text-blue-500">Service</span></h1>
                    <p className="text-slate-400 mb-10 text-sm font-medium">Last Updated: {lastUpdated}</p>

                    <div className="space-y-12">
                        {sections.map((section, index) => (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.1 }}
                                key={index}
                                className="relative pl-12"
                            >
                                <div className="absolute left-0 top-1 p-2 bg-slate-900 border border-slate-800 rounded-xl">
                                    {section.icon}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{section.title}</h3>
                                <p className="text-slate-400 leading-relaxed">
                                    {section.content}
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="mt-16 pt-8 border-t border-slate-800 text-center">
                        <p className="text-slate-500 text-sm italic">
                            Questions about our terms? Contact us at <span className="text-blue-500 hover:underline cursor-pointer">legal@socialpulse.me</span>
                        </p>
                    </div>
                </div>

                <footer className="mt-12 text-center text-slate-500 text-xs">
                    &copy; 2025 SocialPulse Inc. All rights reserved. Professional Grade Social Networking.
                </footer>
            </motion.div>
        </div>
    );
};

export default TermsOfService;
