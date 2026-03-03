import { Eye, Lock, Shield } from "lucide-react";
import FeatureCard from "../common/FeatureCard";

export default function PrivacyCommitment() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">
                        Our Privacy Commitment
                    </h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        At SpaceMatch, we are committed to maintaining the trust
                        and confidence of our visitors and customers.
                    </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<Shield className="w-6 h-6 text-white" />}
                        title="Data Protection"
                        description="We implement robust security measures to protect your personal information from unauthorized access and disclosure."
                    />
                    <FeatureCard
                        icon={<Lock className="w-6 h-6 text-white" />}
                        title="Secure Transactions"
                        description="All payment transactions are encrypted using industry-standard SSL technology to ensure your financial information remains secure."
                    />
                    <FeatureCard
                        icon={<Eye className="w-6 h-6 text-white" />}
                        title="Transparency"
                        description="We are transparent about what data we collect, how we use it, and with whom we share it. You always maintain control over your information."
                    />
                </div>
            </div>
        </section>
    );
}
