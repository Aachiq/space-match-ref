import { ReactNode } from 'react';
import FramerMotion from '../common/FramerMotion'

export default function ShippingCostItem({
    shippingType,
    costDetails
}: {
    shippingType: string;
    costDetails: ReactNode[]
}) {
    return (
        <FramerMotion
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-white p-8 rounded-lg shadow-sm"
        >
            <h3 className="font-serif text-xl text-gray-900 mb-4 font-bold">{shippingType}</h3>
            <ul className="space-y-4">
                {
                    costDetails.map((item, index) => 
                        <li key={index} className="flex justify-between items-center pb-2 border-b border-gray-100">
                            {item}
                        </li>
                    )
                }
            </ul>
        </FramerMotion>
    )
}
