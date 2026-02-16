import Image from "next/image";
import FramerMotion from "../common/FramerMotion";
import ShippingCostItem from "./ShippingCostItem";


export default function ShippingCosts() {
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
                    <h2 className="font-serif text-3xl text-gray-900 mb-4">Shipping Costs</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Shipping costs are calculated based on your location, the size and weight of the items, and your chosen delivery method.
                    </p>
                </FramerMotion>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <ShippingCostItem
                        shippingType="Standard Shipping"
                        costDetails={[
                            <>
                                <span className="text-gray-600 flex items-center gap-1">Orders under <Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 500</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1"><Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 50</span>
                            </>,
                            <>
                                <span className="text-gray-600 flex items-center gap-1">Orders over <Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 500</span>
                                <span className="font-medium text-green-600">FREE</span>
                            </>,
                            <>
                                <span className="text-gray-600">Other UAE Emirates</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1"><Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 75-150</span>
                            </>,
                            <>
                                <span className="text-gray-600">GCC Countries</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1">From <Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 200</span>
                            </>
                        ]}
                    />

                    <ShippingCostItem
                        shippingType="Premium Services"
                        costDetails={[
                            <>
                                <span className="text-gray-600">White Glove Delivery</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1">From <Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 250</span>
                            </>,
                            <>
                                <span className="text-gray-600">Assembly Service</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1">From <Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 150</span>
                            </>,
                            <>
                                <span className="text-gray-600">Express Delivery (Dubai)</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1"><Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 100</span>
                            </>,
                            <>
                                <span className="text-gray-600">Scheduled Delivery Window</span>
                                <span className="font-medium text-gray-900 flex items-center gap-1"><Image width={18} height={18} src="/ed.png" className='w-[18px] inline-block' alt="" /> 75</span>
                            </>
                        ]}
                    />
                </div>

                <FramerMotion
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="mt-8 bg-gray-50 p-6 rounded-lg"
                >
                    <p className="text-gray-600 text-sm">
                        <strong>Note:</strong> Exact shipping costs will be calculated at checkout based on your specific order and delivery location. For oversized or specialty items, additional shipping charges may apply.
                    </p>
                </FramerMotion>
            </div>
        </section>

    )
}
