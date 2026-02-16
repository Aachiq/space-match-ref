import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Search, Mail, Phone } from 'lucide-react';
import PageMeta from '../components/seo/PageMeta';

interface FAQItem {
  question: string;
  answer: string;
  category: string;
}

const FAQPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleItem = (question: string) => {
    setExpandedItems(prev => 
      prev.includes(question) 
        ? prev.filter(item => item !== question) 
        : [...prev, question]
    );
  };

  const faqCategories = [
    { id: 'all', name: 'All Questions' },
    { id: 'orders', name: 'Orders & Shipping' },
    { id: 'products', name: 'Products & Materials' },
    { id: 'returns', name: 'Returns & Refunds' },
    { id: 'account', name: 'Account & Payment' },
    { id: 'care', name: 'Product Care' },
  ];

  const faqItems: FAQItem[] = [
    // Orders & Shipping
    {
      question: "How long will it take to receive my order?",
      answer: "Delivery times vary depending on the product and your location. Standard delivery within Dubai typically takes 3-5 business days. For other Emirates and international shipping, delivery can take 7-14 business days. Custom and made-to-order pieces may require 4-8 weeks. You'll receive a more accurate delivery estimate at checkout.",
      category: "orders"
    },
    {
      question: "Do you offer international shipping?",
      answer: "Yes, we offer international shipping to select countries in the GCC, Middle East, and beyond. Shipping costs and delivery times vary by destination. Please note that additional customs duties and taxes may apply for international orders, which are the responsibility of the recipient.",
      category: "orders"
    },
    {
      question: "Can I track my order?",
      answer: "Yes, once your order ships, you'll receive a confirmation email with tracking information. You can also track your order by logging into your account on our website and viewing your order history.",
      category: "orders"
    },
    {
      question: "Do you offer assembly services?",
      answer: "Yes, we offer professional assembly services for most furniture items. This service can be added during checkout for an additional fee. Our skilled technicians will ensure your furniture is properly assembled and positioned according to your preferences.",
      category: "orders"
    },
    
    // Products & Materials
    {
      question: "Are your products authentic designer pieces?",
      answer: "Absolutely. All products sold on Marahb are 100% authentic designer pieces sourced directly from the original manufacturers or authorized distributors. We provide certificates of authenticity for all designer furniture.",
      category: "products"
    },
    {
      question: "Do you offer custom furniture options?",
      answer: "Yes, many of our furniture pieces can be customized with different fabrics, finishes, and dimensions. Look for the 'Customizable' label on product pages. For bespoke furniture needs, please contact our design consultants who can assist with special orders.",
      category: "products"
    },
    {
      question: "What materials are used in your furniture?",
      answer: "We offer furniture crafted from a variety of premium materials including solid woods (oak, walnut, teak), high-grade metals, genuine leather, premium fabrics, marble, glass, and more. Each product page provides detailed information about the specific materials used.",
      category: "products"
    },
    
    // Returns & Refunds
    {
      question: "When will I receive my refund?",
      answer: "Once we receive and inspect your return, we'll process your refund within 5-7 business days. Refunds will be issued to the original payment method. Please note that shipping charges are non-refundable unless the return is due to our error.",
      category: "returns"
    },
    
    // Account & Payment
    {
      question: "What payment methods do you accept?",
      answer: "We accept major credit cards (Visa, Mastercard, American Express), debit cards, bank transfers.",
      category: "account"
    },
    {
      question: "Is my payment information secure?",
      answer: "Yes, we use industry-standard encryption and security protocols to protect your payment information. We are PCI DSS compliant and never store your full credit card details on our servers.",
      category: "account"
    },
    {
      question: "How do I create an account?",
      answer: "You can create an account by clicking the 'Sign Up' button in the top right corner of our website. You'll need to provide your email address and create a password. You can also create an account during the checkout process.",
      category: "account"
    },
    
    // Product Care
    {
      question: "How should I care for leather furniture?",
      answer: "For leather furniture, dust regularly with a clean, dry cloth. Clean spills immediately with a slightly damp cloth, then dry thoroughly. Use a leather conditioner every 6-12 months to maintain suppleness. Keep leather furniture away from direct sunlight and heat sources to prevent drying and cracking.",
      category: "care"
    },
    {
      question: "How do I clean upholstered furniture?",
      answer: "For regular maintenance, vacuum upholstery weekly using a soft brush attachment. For spills, blot (don't rub) immediately with a clean, dry white cloth. For deeper cleaning, we recommend professional upholstery cleaning services. Always check the care label for specific instructions.",
      category: "care"
    },
    {
      question: "How should I care for wooden furniture?",
      answer: "Dust wooden furniture regularly with a soft, dry cloth. Clean with a slightly damp cloth followed by a dry cloth. Use furniture polish or wax sparingly, no more than twice a year. Protect from direct sunlight and use coasters for drinks to prevent water rings and heat damage.",
      category: "care"
    }
  ];

  const filteredFAQs = faqItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  const DESCRIPTION = "Find answers to common questions about our products, ordering process, shipping, returns, and more. Our comprehensive FAQ page is designed to help you with all your inquiries and provide the information you need for a seamless shopping experience.";

  return (
    <div className="bg-white">
      <PageMeta title="FAQ"  desc={DESCRIPTION}/>
      {/* Hero Section */}
      <section className="relative py-16 bg-gray-50">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="font-serif text-4xl md:text-5xl text-gray-900 mb-6">
              Frequently Asked Questions
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Find answers to common questions about our products, ordering process, shipping, returns, and more.
            </p>
            
            {/* Search Bar */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search for answers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="py-16">
        <div className="container-custom">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Categories Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-1"
            >
              <div className="bg-gray-50 rounded-lg p-6 sticky top-24">
                <h3 className="font-serif text-xl text-gray-900 mb-4 font-bold">Categories</h3>
                <nav className="space-y-2">
                  {faqCategories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setActiveCategory(category.id)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                        activeCategory === category.id
                          ? 'bg-black text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </nav>
              </div>
            </motion.div>

            {/* FAQ Items */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-3"
            >
              <div className="space-y-6">
                {filteredFAQs.length > 0 ? (
                  filteredFAQs.map((faq, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.05 }}
                      className="border border-gray-200 rounded-lg overflow-hidden"
                    >
                      <button
                        onClick={() => toggleItem(faq.question)}
                        className="w-full flex items-center justify-between p-6 text-left bg-white hover:bg-gray-50 transition-colors"
                      >
                        <h3 className="font-medium text-lg text-gray-900">{faq.question}</h3>
                        {expandedItems.includes(faq.question) ? (
                          <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                        )}
                      </button>
                      
                      {expandedItems.includes(faq.question) && (
                        <div className="p-6 bg-gray-50 border-t border-gray-200">
                          <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                        </div>
                      )}
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No results found</h3>
                    <p className="text-gray-600 mb-4">
                      We couldn't find any FAQs matching your search. Please try different keywords or browse by category.
                    </p>
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory('all');
                      }}
                      className="text-black font-medium hover:underline"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Still Have Questions */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl text-gray-900 mb-4">Still Have Questions?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our customer service team is here to help. Reach out to us through any of the following channels.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white p-8 rounded-lg shadow-sm text-center"
            >
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
                <Mail className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Email Us</h3>
              <p className="text-gray-600 mb-4">
                Send us an email and we'll get back to you within 24 hours.
              </p>
              <a href="mailto:contact@marahb.ae" className="text-black font-medium hover:underline">
                contact@marahb.ae
              </a>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white p-8 rounded-lg shadow-sm text-center"
            >
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
                <Phone className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">Call Us</h3>
              <p className="text-gray-600 mb-4">
                Speak with our customer service team directly.
              </p>
              <a href="tel:+971552742424" className="text-black font-medium hover:underline">
                +971 55 274 2424
              </a>
              <p className="text-sm text-gray-500 mt-2">
                Mon-Fri: 9AM-6PM GST
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQPage;