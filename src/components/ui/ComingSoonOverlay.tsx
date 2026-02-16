"use client"
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Bell, ArrowRight, Sparkles, CheckCircle, AlertCircle } from 'lucide-react';

interface ComingSoonOverlayProps {
  title: string;
  subtitle: string;
  description: string;
  icon?: React.ElementType;
  features: {
    icon: React.ElementType;
    title: string;
    desc: string;
  }[];
  backgroundContent: React.ReactNode;
  notificationMessage?: string;
  emailService?: (email: string) => Promise<any>;

  showForm?: boolean;
}

const ComingSoonOverlay: React.FC<ComingSoonOverlayProps> = ({
  title,
  subtitle,
  description,
  icon: IconComponent = Sparkles,
  features,
  backgroundContent,
  notificationMessage = "Be the first to explore our new features",

  emailService,
  showForm = true
}) => {
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !email.includes('@')) {
      setStatus('error');
      setErrorMessage('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setStatus('idle');

    try {
      // Send email notification if service provided
      if (emailService) {
        await emailService(email.toLowerCase().trim());
      }

      setStatus('success');
      setEmail('');
    } catch (error) {
      console.error('Error subscribing:', error);
      setStatus('error');
      setErrorMessage('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Background Content - Blurred */}
      <div className="absolute inset-0">
        <div className="filter blur-sm opacity-30">
          {backgroundContent}
        </div>
      </div>

      {/* Coming Soon Overlay Content */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl mx-auto text-center"
          >
            {/* Floating Icon */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-stone-600 to-stone-800 rounded-full mb-8 shadow-2xl"
            >
              <IconComponent className="w-10 h-10 text-white" />
            </motion.div>

            {/* Main Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="font-serif text-4xl md:text-6xl text-gray-900 mb-6"
            >
              {title}
              <br />
              <span className="bg-gradient-to-r from-stone-600 to-stone-800 bg-clip-text text-transparent">
                {subtitle}
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-xl text-gray-600 mb-12 leading-relaxed max-w-xl mx-auto"
            >
              {description}
            </motion.p>

            {/* Email Subscription Form - Only show if showForm is true */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-gray-200/50 max-w-md mx-auto"
              >
                {status === 'success' ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-4"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                      className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4"
                    >
                      <CheckCircle className="w-8 h-8 text-white" />
                    </motion.div>
                    <h3 className="font-medium text-gray-900 text-lg mb-2">Perfect!</h3>
                    <p className="text-gray-600">We'll notify you when this feature launches.</p>
                  </motion.div>
                ) : (
                  <div>
                    <div className="flex items-center justify-center mb-6">
                      <Bell className="w-6 h-6 text-stone-600 mr-3" />
                      <h3 className="font-medium text-gray-900 text-lg">Get Early Access</h3>
                    </div>

                    {status === 'error' && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-center"
                      >
                        <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0" />
                        <span className="text-red-700 text-sm">{errorMessage}</span>
                      </motion.div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email address"
                          required
                          disabled={isSubmitting}
                          className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all duration-300 bg-white/90 text-gray-900 placeholder-gray-500 disabled:opacity-50"
                        />
                      </div>
                      
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-300 flex items-center justify-center shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            <span>Subscribing...</span>
                          </>
                        ) : (
                          <>
                            <span>Notify Me When Available</span>
                            <ArrowRight className="w-5 h-5 ml-2" />
                          </>
                        )}
                      </button>
                    </form>

                    <p className="text-sm text-gray-500 mt-4">
                      {notificationMessage}
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Features Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto"
            >
              {features.map((feature) => (
                <div key={feature.title} className="text-center">
                  <div className="w-12 h-12 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <feature.icon className="w-6 h-6 text-stone-600" />
                  </div>
                  <h4 className="font-medium text-gray-900 mb-2">{feature.title}</h4>
                  <p className="text-sm text-gray-600">{feature.desc}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonOverlay;