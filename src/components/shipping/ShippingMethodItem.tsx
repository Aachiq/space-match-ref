import { JSX, ReactNode } from 'react';
import FramerMotion from '../common/FramerMotion'

interface IShippingMethodItem {
    icon: JSX.Element;
    title: string;
    description: string;
    options: string[];
    note: ReactNode;
}

export default function ShippingMethodItem({
    icon,
    title,
    description,
    options,
    note
}: IShippingMethodItem) {
    return (
        <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white p-8 rounded-lg shadow-sm"
        >
            <div className="w-12 h-12 bg-black rounded-lg flex items-center justify-center mb-6">
                {icon}
            </div>
            <h3 className="font-serif text-xl text-gray-900 mb-3 font-bold">{title}</h3>
            <p className="text-gray-600 mb-4">
                {description}
            </p>
            <ul className="list-disc pl-6 mb-4 text-gray-600">
                {options.map((item, index) => <li key={index}>{item}e</li>)}
            </ul>
            <p className="text-sm text-gray-500">
                {note}
            </p>
        </FramerMotion>
    )
}
