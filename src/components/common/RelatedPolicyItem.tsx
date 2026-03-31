import { JSX } from "react"

interface IRelatedPolicyItemProps {
    icon: JSX.Element;
    title: string;
    description: string;
    textAction: string;
    href: string;
}
export default function RelatedPolicyItem({ icon, title, description, textAction, href }: IRelatedPolicyItemProps) {
    return (
        <div className="bg-gray-50 p-6 rounded-lg">
            {icon}
            <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">{title}</h3>
            <p className="text-gray-600 mb-4">
                {description}
            </p>
            <a href={href} className="text-black font-medium hover:underline">
                {textAction}
            </a>
        </div>
    )
}
