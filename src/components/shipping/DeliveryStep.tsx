import FramerMotion from '../common/FramerMotion'

export default function DeliveryStep({
    stepNumber,
    title,
    description
}: {
    stepNumber: number;
    title: string;
    description: string;
}) {
    return (
        <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white p-6 rounded-lg shadow-sm text-center"
        >
            <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-white font-bold">{stepNumber}</span>
            </div>
            <h3 className="font-serif text-lg text-gray-900 mb-3 font-bold">{title}</h3>
            <p className="text-gray-600">
                {description}
            </p>
        </FramerMotion>
    )
}
