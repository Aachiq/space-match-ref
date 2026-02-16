import Link from "next/link";
import FramerMotion from "../common/FramerMotion";

const shippingFaqList = [
    {
        question: "Can I change my delivery address after placing an order?",
        answer: "Yes, you can change your delivery address as long as your order hasn't entered the shipping process. Please contact our customer service team as soon as possible with your order number and new delivery details. Changes to international shipping addresses may incur additional fees."
    },
    {
        question: "What if I'm not available during my scheduled delivery time?",
        answer: "If you're unable to be present during your scheduled delivery, you can either authorize someone else to accept the delivery on your behalf or reschedule. Please notify us at least 48 hours in advance to avoid rescheduling fees."
    },
    {
        question: "Do you deliver to apartments and high-rise buildings?",
        answer: "Yes, we deliver to apartments and high-rise buildings. For standard delivery, items will be delivered to your building's main entrance or loading dock. With white glove service, we'll deliver to your specific apartment. Please ensure you've notified your building management and secured any necessary elevator reservations."
    },
    {
        question: "How will I know when my order will be delivered?",
        answer: "You'll receive an email with tracking information when your order ships. For scheduled deliveries, our team will contact you to arrange a specific delivery date and time window. You can also track your order status through your account on our website."
    },
    {
        question: "What happens if my item arrives damaged?",
        answer: "If your item arrives damaged, please note the damage on the delivery receipt and take photos. Contact our customer service team within 48 hours, and we'll arrange for a replacement or repair. Please keep all original packaging until the issue is resolved."
    }
]

export default function ShippingFaq() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="container-custom">
                <FramerMotion
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">Frequently Asked Questions</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Answers to common questions about our shipping and delivery process.
                    </p>
                </FramerMotion>

                <div className="max-w-3xl mx-auto space-y-6">
                    {shippingFaqList.map((faq, index) => (
                        <FramerMotion
                            key={index}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                            className="bg-white p-6 rounded-lg shadow-sm"
                        >
                            <h3 className="font-medium text-lg text-gray-900 mb-3">{faq.question}</h3>
                            <p className="text-gray-600">{faq.answer}</p>
                        </FramerMotion>
                    ))}
                </div>

                <FramerMotion
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="text-center mt-12"
                >
                    <Link href="/faq" className="inline-flex items-center text-black font-medium hover:underline">
                        View All FAQs
                        <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                    </Link>
                </FramerMotion>
            </div>
        </section>
    )
}
