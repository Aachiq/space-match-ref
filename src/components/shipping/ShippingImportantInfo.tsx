import { AlertTriangle, Clock, MapPin, Package } from "lucide-react";
import FramerMotion from "../common/FramerMotion";
import ImportantInfoCard from "./ImportantInfoCard";

export default function ShippingImportantInfo() {
    return (
        <section className="py-16">
            <div className="container-custom">
                <FramerMotion
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">Important Information</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Additional details to ensure a smooth delivery experience.
                    </p>
                </FramerMotion>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

                    <ImportantInfoCard
                        icon={<MapPin className="w-6 h-6 text-black mr-4 flex-shrink-0 mt-1" />}
                        title="Delivery Access"
                        description="Please ensure there is adequate access to your delivery location. This includes:"
                        opttions={[
                            "Sufficient space for large furniture items",
                            "Elevator access for apartments above ground floor",
                            "Parking availability for delivery vehicles",
                            "Notification to building management if required"
                        ]}
                    />

                    <ImportantInfoCard
                        icon={<Clock className="w-6 h-6 text-black mr-4 flex-shrink-0 mt-1" />}
                        title="Delivery Rescheduling"
                        description="If you need to reschedule your delivery:"
                        opttions={[
                            "Contact us at least 48 hours before your scheduled delivery",
                            "A rescheduling fee may apply for changes with less notice",
                            "We'll work with you to find a new delivery date",
                            "Multiple reschedules may result in additional fees"
                        ]}
                    />

                    <ImportantInfoCard
                        icon={<AlertTriangle className="w-6 h-6 text-black mr-4 flex-shrink-0 mt-1" />}
                        title="Inspection & Damages"
                        description="When receiving your delivery:"
                        opttions={[
                            "Inspect all items carefully before signing for delivery",
                            "Note any damage on the delivery receipt",
                            "Take photos of any damage for your records",
                            "Contact us within 48 hours to report any issues"
                        ]}
                    />

                    <ImportantInfoCard
                        icon={<Package className="w-6 h-6 text-black mr-4 flex-shrink-0 mt-1" />}
                        title="Special Orders & Backorders"
                        description="For special orders and backordered items:"
                        opttions={[
                            "We'll provide estimated availability timeframes",
                            "You'll be updated regularly on the status",
                            "You may choose to receive partial shipments",
                            "Cancellation policies vary for special orders"
                        ]}
                    />
                    
                </div>
            </div>
        </section>
    )
}
