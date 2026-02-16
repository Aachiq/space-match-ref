import { JSX } from "react";
import FramerMotion from "../common/FramerMotion";

interface IContactCardProps {
    icon: JSX.Element;
    title: string;
    description: string;
    contactInfo: string;
    openingDate?: string;
}
export default function ContactCard({
    icon,
    title,
    description,
    contactInfo,
    openingDate
}: IContactCardProps) {
    return (
        <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-white p-8 rounded-lg shadow-sm text-center"
        >
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
                {icon}
            </div>
            <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">{title}</h3>
            <p className="text-gray-600 mb-4">
                {description}
            </p>
            <a href="mailto:contact@marahb.ae" className="text-black font-medium hover:underline">
                {contactInfo}
            </a>
            {openingDate && <p className="text-sm text-gray-500 mt-2">
                {openingDate}
            </p>}
        </FramerMotion>
    )
}
