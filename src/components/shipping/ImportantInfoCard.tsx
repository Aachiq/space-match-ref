import { JSX } from "react";
import FramerMotion from "../common/FramerMotion";

interface IimportantInfoCardProps {
    icon: JSX.Element;
    title: string;
    description: string;
    opttions: string[];
}

export default function ImportantInfoCard({ icon, title, description, opttions }: IimportantInfoCardProps) {
    return (
        <FramerMotion
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white p-8 rounded-lg shadow-sm"
        >
            <div className="flex items-start mb-6">
                {icon}
                <div>
                    <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">{title}</h3>
                    <p className="text-gray-600 mb-4">
                        {description}
                    </p>
                    <ul className="list-disc pl-6 text-gray-600 space-y-2">
                        {opttions.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                </div>
            </div>
        </FramerMotion>
    )
}
