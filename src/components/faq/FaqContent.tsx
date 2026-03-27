"use client"
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { useState } from 'react'
import FramerMotion from '../common/FramerMotion';
import { FAQCategoryItem, FAQItem } from '@/data/faq';
import HeroSection from '../common/HeroSection';
import Link from 'next/link';

interface IFaqContent {
    faqCategories: FAQCategoryItem[],
    faqItems: FAQItem[]
}

export default function FaqContent({
    faqItems,
    faqCategories
}: IFaqContent) {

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

    const filteredFAQs = faqItems.filter(item => {
        const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
        const matchesSearch = searchQuery === '' ||
            item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.answer.toLowerCase().includes(searchQuery.toLowerCase());

        return matchesCategory && matchesSearch;
    });

    return (
        <div>
            {/* Hero Section */}
            <HeroSection
                title='Frequently Asked Questions'
                description='Find answers to common questions about our products, ordering process, shipping, returns, and more.'
            >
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
            </HeroSection>
            {/* FAQ Content */}
            <section className="py-16">
                <div className="container-custom">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                        {/* Categories Sidebar */}
                        <FramerMotion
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
                                            className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${activeCategory === category.id
                                                ? 'bg-black text-white'
                                                : 'text-gray-700 hover:bg-gray-100'
                                                }`}
                                        >
                                            {category.name}
                                        </button>
                                    ))}
                                </nav>
                            </div>
                        </FramerMotion>

                        {/* FAQ Items */}
                        <FramerMotion
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="lg:col-span-3"
                        >
                            <div className="space-y-6">
                                {filteredFAQs.length > 0 ? (
                                    filteredFAQs.map((faq, index) => (
                                        <FramerMotion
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

                                            <div className={`p-6 bg-gray-50 border-t border-gray-200 ${expandedItems.includes(faq.question) ? '' : 'hidden'}`}>
                                                <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                                                {faq.link && (
                                                    <Link href={faq.link.href} className="inline-block mt-3 text-sm text-[#d6ac60] hover:underline font-medium">
                                                        {faq.link.text} →
                                                    </Link>
                                                )}
                                            </div>
                                        </FramerMotion>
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
                        </FramerMotion>
                    </div>
                </div>
            </section>
        </div>
    )
}
