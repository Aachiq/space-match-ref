import FramerMotion from '../common/FramerMotion'
import DeliveryServiceType from './DeliveryServiceType';
import DeliveryStep from './DeliveryStep'

export interface IDeliveryServiceType {
    deliveryType: string;
    options: string[];
}

const deliveryServiceTypes: IDeliveryServiceType[] = [
  {
    deliveryType: "Standard Delivery",
    options: [
      "The carrier will deliver to your door or building entrance",
      "You'll need to sign for the delivery",
      "Have identification ready to verify your identity",
      "Inspect items for visible damage before signing",
      "You're responsible for bringing items inside and any assembly"
    ]
  },
  {
    deliveryType: "White Glove Delivery",
    options: [
      "Our team will call 30-60 minutes before arrival",
      "They'll deliver to your room of choice",
      "Professional assembly is included",
      "All packaging materials will be removed",
      "You'll have time to inspect items before the team leaves"
    ]
  }
]
export default function DeliveryProcess() {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container-custom">
        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-serif text-3xl text-gray-900 mb-4">Delivery Process</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Understanding our delivery process helps ensure a smooth experience from purchase to setup.
          </p>
        </FramerMotion>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <DeliveryStep
            stepNumber={1}
            title='Order Confirmation'
            description="You'll receive an email confirming your order details and estimated delivery timeframe."
          />

          <DeliveryStep
            stepNumber={2}
            title='Processing & Preparation'
            description="We prepare your order, conduct quality checks, and package it securely for shipping."
          />
          <DeliveryStep
            stepNumber={3}
            title='Shipping Notification'
            description="You'll receive a shipping confirmation with tracking information when your order ships."
          />

          <DeliveryStep
            stepNumber={4}
            title='Delivery'
            description=" Our delivery team will contact you to schedule a delivery date and time that works for you.."
          />
        </div>

        <FramerMotion
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 bg-white p-8 rounded-lg shadow-sm"
        >
          <h3 className="font-serif text-xl text-gray-900 mb-4 font-bold">What to Expect on Delivery Day</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {deliveryServiceTypes.map((item, index) => <DeliveryServiceType key={index} deliveryType={item.deliveryType} options={item.options}/>)}
          </div>
        </FramerMotion>
      </div>
    </section>
  )
}
