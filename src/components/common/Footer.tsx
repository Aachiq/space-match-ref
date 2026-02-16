"use client"
import { useState } from 'react';
import { Mail, Phone, Instagram, Facebook, Twitter, Youtube, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
   const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || ''; 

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
        
        const response = await fetch(`${API_BASE_URL}/api/send-email`, {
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
    <footer>
      <div className="bg-[#111] text-white py-12">
        <div className="container-luxury text-center">
          <h3 className="font-serif text-xl md:text-2xl tracking-wide uppercase mb-4">
            Join Our Newsletter
          </h3>
          <p className="text-white/60 text-sm mb-6 max-w-md mx-auto">
            Subscribe for exclusive offers, design tips, and new arrivals.
          </p>
          <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              placeholder="Your email address"
              onChange={(e) => {
                setEmail(e.target.value);
                resetNewsletterStatus();
              }}
              className="flex-1 px-4 py-3 bg-transparent border border-white/30 text-white text-sm placeholder:text-white/40 focus:outline-none focus:border-white"
              disabled={newsletterStatus === 'loading'}
              required
            />
            <button 
              type="submit"
              disabled={newsletterStatus === 'loading' || newsletterStatus === 'success'}
              className="px-8 py-3 bg-white text-[#111] text-xs font-medium uppercase tracking-[0.1em] hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {newsletterStatus === 'loading' && <Loader2 className="w-3 h-3 mr-2 animate-spin" />}
              {newsletterStatus === 'loading' ? 'Sending...' : 'Subscribe'}
            </button>
          </form>
          {newsletterMessage && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 p-2 text-xs flex items-center justify-center gap-2 max-w-md mx-auto ${
                newsletterStatus === 'success' 
                  ? 'text-green-300' 
                  : 'text-red-300'
              }`}
            >
              {newsletterStatus === 'success' ? (
                <CheckCircle className="w-3 h-3 shrink-0" />
              ) : (
                <AlertCircle className="w-3 h-3 shrink-0" />
              )}
              <span>{newsletterMessage}</span>
            </motion.div>
          )}
        </div>
      </div>

      <div className="bg-white border-t border-[#e5e5e5]">
        <div className="container-luxury py-16">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="space-y-5">
              <Image 
                width={128}
                height={64}
                src="/Design sans titre.png" 
                alt="Marahb" 
                className="h-12 w-auto object-contain"
              />
              <p className="text-[#666] text-sm leading-relaxed max-w-xs">
                Curating the finest furniture designs from around the world, bringing elegance and sophistication to your home.
              </p>
              <div className="flex space-x-3 pt-2">
                <a href="#" className="p-1.5 text-[#999] hover:text-[#111] transition-colors">
                  <Instagram size={18} />
                </a>
                <a href="#" className="p-1.5 text-[#999] hover:text-[#111] transition-colors">
                  <Facebook size={18} />
                </a>
                <a href="#" className="p-1.5 text-[#999] hover:text-[#111] transition-colors">
                  <Twitter size={18} />
                </a>
                <a href="#" className="p-1.5 text-[#999] hover:text-[#111] transition-colors">
                  <Youtube size={18} />
                </a>
              </div>
            </div>

            <div className="space-y-5">
              <h4 className="text-[#111] text-xs font-medium uppercase tracking-[0.1em]">Shop</h4>
              <ul className="space-y-3">
                {[
                  { name: 'Living Room', href: '/category/living-room' },
                  { name: 'Bedroom', href: '/category/bedroom' },
                  { name: 'Dining', href: '/category/dining-room' },
                  { name: 'Office', href: '/category/office' },
                  { name: 'Kitchen', href: '/category/kitchen' },
                  { name: 'Outdoor', href: '/category/outdoor' },
                ].map((item) => (
                  <li key={item.name}>
                    <Link href={item.href} className="text-[#666] hover:text-[#111] transition-colors text-sm">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <h4 className="text-[#111] text-xs font-medium uppercase tracking-[0.1em]">Customer Service</h4>
              <ul className="space-y-3">
                {[
                  { name: 'Contact Us', href: '/about#contact' },
                  { name: 'FAQ', href: '/faq' },
                  { name: 'Shipping & Delivery', href: '/shipping-delivery' },
                  { name: 'Privacy Policy', href: '/privacy-policy' },
                  { name: 'Terms of Service', href: '/terms-of-service' },
                ].map((item) => (
                  <li key={item.name}>
                    <Link href={item.href} className="text-[#666] hover:text-[#111] transition-colors text-sm">
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-5">
              <h4 className="text-[#111] text-xs font-medium uppercase tracking-[0.1em]">Contact</h4>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Mail size={14} className="text-[#999] mr-3" />
                  <span className="text-[#666] text-sm">contact@marahb.ae</span>
                </div>
                <div className="flex items-center">
                  <Phone size={14} className="text-[#999] mr-3" />
                  <span className="text-[#666] text-sm">+971 55 274 2424</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14 pt-8 border-t border-[#e5e5e5]">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-3 md:space-y-0">
              <p className="text-[#999] text-xs">
                &copy; {new Date().getFullYear()} Marahb. All rights reserved. All prices include VAT.
              </p>
              <div className="flex space-x-6 text-xs">
                <Link href="/privacy-policy" className="text-[#999] hover:text-[#111] transition-colors">
                  Privacy Policy
                </Link>
                <Link href="/terms-of-service" className="text-[#999] hover:text-[#111] transition-colors">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
