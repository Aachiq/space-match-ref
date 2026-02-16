import FramerMotion from '../common/FramerMotion'

export default function ShippingDeliveryTimeFrames() {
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
          <h2 className="font-serif text-3xl text-gray-900 mb-4">Delivery Timeframes</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Estimated delivery times vary based on product availability and your location.
          </p>
        </FramerMotion>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Location</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">In-Stock Items</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Made-to-Order</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Custom Pieces</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Dubai</td>
                  <td className="px-6 py-4 text-sm text-gray-600">3-5 business days</td>
                  <td className="px-6 py-4 text-sm text-gray-600">2-4 weeks</td>
                  <td className="px-6 py-4 text-sm text-gray-600">6-10 weeks</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Other UAE Emirates</td>
                  <td className="px-6 py-4 text-sm text-gray-600">5-7 business days</td>
                  <td className="px-6 py-4 text-sm text-gray-600">2-4 weeks</td>
                  <td className="px-6 py-4 text-sm text-gray-600">6-10 weeks</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">GCC Countries</td>
                  <td className="px-6 py-4 text-sm text-gray-600">7-14 business days</td>
                  <td className="px-6 py-4 text-sm text-gray-600">3-5 weeks</td>
                  <td className="px-6 py-4 text-sm text-gray-600">8-12 weeks</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 text-sm text-gray-900">Other International</td>
                  <td className="px-6 py-4 text-sm text-gray-600">14-21 business days</td>
                  <td className="px-6 py-4 text-sm text-gray-600">4-6 weeks</td>
                  <td className="px-6 py-4 text-sm text-gray-600">10-14 weeks</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              <strong>Note:</strong> These timeframes are estimates and may vary due to factors such as customs clearance, remote locations, or unforeseen circumstances. You will receive more specific delivery estimates during checkout and in your order confirmation.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
