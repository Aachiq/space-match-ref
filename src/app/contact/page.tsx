export const dynamic = 'force-dynamic';
import FramerMotion from "@/components/common/FramerMotion";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import ContactForm from "@/components/contact/ContactForm";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import { Mail, MapPin, Phone } from "lucide-react";

export async function generateMetadata() {
    return generatePageMetadata(
        "Spacematch | Contact",
        "Curating the finest furniture designs from around the world, bringing elegance and sophistication to your home.",
        "/contact",
    );
}

export default function Contact() {
    return (
       <>
        <SchemaMarkup
            schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
        />
        <div className="bg-white">
            {/* Hero Section */}
            <section className="relative py-20 bg-gray-50">
                <div className="container-custom">
                    <FramerMotion
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="text-center max-w-3xl mx-auto"
                    >
                        <h1 className="font-serif text-4xl md:text-5xl text-gray-900 mb-6">
                            Contact SpaceMatch
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                            Curating the finest furniture designs from around
                            the world, bringing elegance and sophistication to
                            your home.
                        </p>
                    </FramerMotion>
                </div>
            </section>

            {/* Contact Section */}
            <section id="contact" className="py-16 bg-gray-100">
                <div className="container-custom">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <FramerMotion
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <h2 className="font-serif text-3xl text-gray-900 mb-6">
                                Get in Touch
                            </h2>
                            <p className="text-gray-600 mb-8">
                                We'd love to hear from you. Whether you have
                                questions about our products, need design
                                advice, or want to discuss a project, our team
                                is here to help.
                            </p>

                            <div className="space-y-6">
                                <div className="flex items-start">
                                    <MapPin className="w-5 h-5 text-black mt-1 mr-4" />
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-1">
                                            Visit Us
                                        </h4>
                                        <p className="text-gray-600">
                                            Wadi Al Safa 3, Majan, Dubai, United Arab Emirates
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <Mail className="w-5 h-5 text-black mt-1 mr-4" />
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-1">
                                            Email Us
                                        </h4>
                                        <p className="text-gray-600">
                                            contact@spacematch.ae
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <Phone className="w-5 h-5 text-black mt-1 mr-4" />
                                    <div>
                                        <h4 className="font-medium text-gray-900 mb-1">
                                            Call Us
                                        </h4>
                                        <p className="text-gray-600">
                                            +971 50 671 6344
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </FramerMotion>

                        <ContactForm />
                    </div>
                </div>
            </section>
        </div>
       </>
    );
}
