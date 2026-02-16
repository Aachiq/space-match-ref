import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft } from 'lucide-react';
import PageMeta from '../components/seo/PageMeta';

const NotFoundPage: React.FC = () => {
  return (
    <>
      <PageMeta 
        title="404 - Page Not Found"
        desc="The page you're looking for doesn't exist."
      />
      
      <div className="bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center px-4 py-16 min-h-[calc(100vh-200px)]">
        <div className="max-w-2xl w-full text-center">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8"
          >
            <Link to="/" className="inline-block">
              <img
                src="/Design sans titre.png"
                alt="Marahb"
                className="h-20 md:h-24 w-auto mx-auto object-contain"
              />
            </Link>
          </motion.div>

          {/* 404 Number */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-[150px] md:text-[200px] font-bold text-gray-200 leading-none mb-4">
              404
            </h1>
          </motion.div>

          {/* Error Message */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-8"
          >
            <h2 className="text-3xl md:text-4xl font-light text-gray-800 mb-4">
              Page Not Found
            </h2>
            <p className="text-lg text-gray-600 max-w-md mx-auto">
              Sorry, we couldn't find the page you're looking for. 
              It might have been moved or doesn't exist.
            </p>
          </motion.div>

          {/* Decorative Element */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-12"
          >
            <div className="flex items-center justify-center gap-2 text-gray-400">
              <div className="h-px w-16 bg-gradient-to-r from-transparent to-gray-300"></div>
              <Search className="w-5 h-5" />
              <div className="h-px w-16 bg-gradient-to-l from-transparent to-gray-300"></div>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            {/* Primary Button - Back to Home */}
            <Link
              to="/"
              className="group relative inline-flex items-center justify-center px-8 py-4 bg-black text-white font-medium rounded-none overflow-hidden transition-all duration-300 hover:bg-gray-900 w-full sm:w-auto"
            >
              <span className="relative z-10 flex items-center">
                <Home className="w-5 h-5 mr-2" />
                Back to Home
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-gray-900 to-black opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>

            {/* Secondary Button - Go Back */}
            <button
              onClick={() => window.history.back()}
              className="group inline-flex items-center justify-center px-8 py-4 bg-white text-gray-800 font-medium border-2 border-gray-800 rounded-none overflow-hidden transition-all duration-300 hover:bg-gray-800 hover:text-white w-full sm:w-auto"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </button>
          </motion.div>

          {/* Popular links removed per request */}
        </div>
      </div>
    </>
  );
};

export default NotFoundPage;
