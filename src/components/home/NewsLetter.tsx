"use client"
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useState } from "react";
import { API_BACKEND } from "@/utils/constants";

export default function NewsLetter() {
    const [email, setEmail] = useState('');
    const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [newsletterMessage, setNewsletterMessage] = useState('');

    const handleNewsletterSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email || !email.includes('@')) {
            setNewsletterStatus('error');
            setNewsletterMessage('Please enter a valid email address');
            return;
        }

        setNewsletterStatus('loading');

        try {
            const cleanEmail = email.toLowerCase().trim();
            const userName = cleanEmail.split('@')[0];

            const response = await fetch(`${API_BACKEND}/api/send-email`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    toEmail: cleanEmail,
                    toName: userName,
                    type: 'newsletter',
                    templateParams: {
                        PRENOM: userName
                    }
                })
            });

            const data = await response.json();

            if (data.success) {
                setNewsletterStatus('success');
                setNewsletterMessage(data.message || 'Successfully subscribed!');
                setEmail('');
            } else {
                throw new Error(data.error || 'Subscription failed');
            }
        } catch (error) {
            console.error('Newsletter subscription error:', error);
            setNewsletterStatus('error');
            setNewsletterMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
        }
    };

    const resetNewsletterStatus = () => {
        if (newsletterStatus === 'error' || newsletterStatus === 'success') {
            setNewsletterStatus('idle');
            setNewsletterMessage('');
        }
    };

    return (
        <section className="section-spacing bg-white">
            <div className="container-luxury">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="max-w-xl mx-auto text-center"
                >
                    <h2 className="font-serif text-2xl md:text-3xl tracking-wide uppercase mb-4">
                        Stay Inspired
                    </h2>
                    <p className="text-[#666] text-sm tracking-wide mb-8">
                        Be the first to discover new collections, exclusive offers, and design inspiration.
                    </p>

                    <form onSubmit={handleNewsletterSubmit} className="space-y-4">
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    resetNewsletterStatus();
                                }}
                                placeholder="Enter your email address"
                                className="flex-1 px-4 py-3 border border-[#e5e5e5] focus:outline-none focus:border-[#111] text-sm text-[#111] placeholder:text-[#999]"
                                required
                                disabled={newsletterStatus === 'loading'}
                            />
                            <button
                                type="submit"
                                disabled={newsletterStatus === 'loading' || newsletterStatus === 'success'}
                                className="bg-[#111] text-white px-8 py-3 text-xs font-medium uppercase tracking-[0.1em] hover:bg-black transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                            >
                                {newsletterStatus === 'loading' && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
                                {newsletterStatus === 'loading' ? 'Subscribing...' : 'Subscribe'}
                            </button>
                        </div>

                        {newsletterMessage && (
                            <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`p-3 flex items-center gap-2 text-sm ${
                                    newsletterStatus === 'success'
                                        ? 'bg-green-50 text-green-700 border border-green-200'
                                        : 'bg-red-50 text-red-700 border border-red-200'
                                }`}
                            >
                                {newsletterStatus === 'success' ? (
                                    <CheckCircle className="w-4 h-4 flex-shrink-0" />
                                ) : (
                                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                )}
                                <span>{newsletterMessage}</span>
                            </motion.div>
                        )}
                    </form>
                </motion.div>
            </div>
        </section>
    )
}
