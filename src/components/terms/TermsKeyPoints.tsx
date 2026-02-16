import { AlertCircle, FileText, Scale } from 'lucide-react'
import FeatureCard from '../common/FeatureCard'

export default function TermsKeyPoints() {
    return (
        <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">Key Terms Summary</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Important highlights from our vendor agreement
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <FeatureCard
                        icon={<FileText className="w-6 h-6 text-white" />}
                        title="15% Commission"
                        description="Flat commission on gross sales value, with bi-weekly payments to vendors after deductions."
                    />
                    <FeatureCard
                        icon={<Scale className="w-6 h-6 text-white" />}
                        title="DIFC Jurisdiction"
                        description="All disputes governed by Dubai International Finance Centre laws and courts."
                    />
                    <FeatureCard
                        icon={<AlertCircle className="w-6 h-6 text-white" />}
                        title="30 Days Notice"
                        description="Either party may terminate with 30 days written notice for voluntary termination."
                    />
                </div>
            </div>
        </section>
    )
}
