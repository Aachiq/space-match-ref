import { HelpCircle, Mail, Phone } from "lucide-react";
import FramerMotion from "../common/FramerMotion";

export default function ShippingContact() {
    return (
        <section className="py-16">
            <div className="container-custom">
                <div className="bg-white rounded-lg shadow-sm p-8 max-w-3xl mx-auto">
                    <FramerMotion
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="flex flex-col md:flex-row items-center gap-8"
                    >
                        <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center flex-shrink-0">
                            <HelpCircle className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h3 className="font-serif text-2xl text-gray-900 mb-3 font-bold">Need Assistance?</h3>
                            <p className="text-gray-600 mb-4">
                                If you have questions about shipping or delivery, our customer service team is here to help.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <a href="tel:+971506716344" className="inline-flex items-center bg-black text-white px-6 py-3 font-medium hover:bg-gray-900 transition-colors">
                                    <Phone className="w-4 h-4 mr-2" />
                                    Call Us
                                </a>
                                <a href="mailto:shipping@spacematch.ae" className="inline-flex items-center border border-black text-black px-6 py-3 font-medium hover:bg-black hover:text-white transition-colors">
                                    <Mail className="w-4 h-4 mr-2" />
                                    Email Us
                                </a>
                            </div>
                        </div>
                    </FramerMotion>
                </div>
            </div>
        </section>
    )
}
