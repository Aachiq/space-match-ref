import { FileText } from "lucide-react";
import RelatedPolicyItem from "../common/RelatedPolicyItem";

export default function RelatedPolicies() {
    return (
        <section className="py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">
                        Related Policies
                    </h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Review our other policies to understand all aspects of
                        your relationship with SpaceMatch.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <RelatedPolicyItem
                        icon={<FileText className="w-8 h-8 text-black mb-4" />}
                        title="Terms & Conditions"
                        description="Our terms of service governing the use of our website and services."
                        textAction="Read Terms & Conditions"
                        href="/terms-of-service"
                    />
                    <RelatedPolicyItem
                        icon={<FileText className="w-8 h-8 text-black mb-4" />}
                        title="Returns & Refunds"
                        description="Information about our return process and refund policies."
                        textAction="Read Returns Policy"
                        href="/returns-refunds"
                    />
                    <RelatedPolicyItem
                        icon={<FileText className="w-8 h-8 text-black mb-4" />}
                        title="FAQ"
                        description="Frequently asked questions about our platform and services."
                        textAction="Read FAQ"
                        href="/faq"
                    />
                </div>
            </div>
        </section>
    );
}
