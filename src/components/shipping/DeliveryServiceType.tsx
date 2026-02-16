import { IDeliveryServiceType } from "./DeliveryProcess";

export default function DeliveryServiceType({
    deliveryType,
    options
}: IDeliveryServiceType) {
    return (
        <div>
            <h4 className="font-medium text-gray-900 mb-3">{deliveryType}</h4>
            <ul className="list-disc pl-6 mb-4 text-gray-600 space-y-2">
                {options.map((item, index) => <li key={index}>{item}</li>)}
            </ul>
        </div>
    )
}
