import FramerMotion from '../common/FramerMotion'
import { Globe, Package, Truck } from 'lucide-react'
import ShippingMethodItem from './ShippingMethodItem'
import Image from 'next/image'

export default function ShippingMethods() {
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
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">Shipping Methods</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        We offer several shipping options to meet your needs, from standard delivery to white-glove service.
                    </p>
                </FramerMotion>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

                    <ShippingMethodItem
                        icon={<Truck className="w-6 h-6 text-white" />}
                        title="Standard Delivery"
                        description='Our standard shipping service includes delivery to your door. The carrier will contact you to schedule a delivery date.'
                        options={["Delivery to your door", "Available for most items", "Tracking information provided", "3-7 business days within UAE"]}
                        note={
                            <>
                                Free for orders over <Image width={16} height={16} src="/ed.png" className="w-[16px] inline-block" alt='fees_img' /> 500
                            </>
                        }
                    />

                    <ShippingMethodItem
                        icon={<Package className="w-6 h-6 text-white" />}
                        title="White Glove Service"
                        description='Our premium delivery service includes in-room delivery, assembly, and packaging removal.'
                        options={["Delivery to your room of choice", "Professional assembly", "Packaging removal", "Scheduled delivery window"]}
                        note='Available for an additional fee'
                    />

                    <ShippingMethodItem
                        icon={<Globe className="w-6 h-6 text-white" />}
                        title="International Shipping"
                        description='We ship to select countries in the GCC, Middle East, and beyond.'
                        options={["Available for most items", "Customs duties may apply", "Delivery times vary by location", "Tracking information provided"]}
                        note='Shipping costs calculated at checkout'
                    />
                </div>
            </div>
        </section>
    )
}
