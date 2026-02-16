import { JSX } from "react";

interface IFeatureCardProps {
    icon: JSX.Element;
    title: string;
    description: string;
}

export default function FeatureCard({ icon, title, description }: IFeatureCardProps) {
    return (
        <div className="bg-white p-8 rounded-lg shadow-sm text-center">
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
                {icon}
            </div>
            <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">{title}</h3>
            <p className="text-gray-600">
                {description}
            </p>
        </div>
    )
}
