import { AlertCircle, Clock, RefreshCw } from 'lucide-react'
import FeatureCard from '../common/FeatureCard'

export default function ReturnsKeyPoints() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">Key Points Summary</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Important highlights from our Returns and Refunds Policy
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<Clock className="w-6 h-6 text-white" />}
                        title="7-Day Window"
                        description="Return requests must be initiated within 7 days from the date of delivery for eligible items."
                    />
                    <FeatureCard
                        icon={<AlertCircle className="w-6 h-6 text-white" />}
                        title="48-Hour Reporting"
                        description="Report damaged or incorrect deliveries within 48 hours with photographic evidence to qualify."
                    />
                    <FeatureCard
                        icon={<RefreshCw className="w-6 h-6 text-white" />}
                        title="5–7 Business Days"
                        description="Approved refunds are processed to the original payment method within 5 to 7 business days."
                    />
                </div>
            </div>
        </section>
    )
}
